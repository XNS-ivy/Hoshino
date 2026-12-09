import { afterEach, describe, expect, it, spyOn } from "bun:test"
import NodeCache from "@cacheable/node-cache"
import { Boom } from "@hapi/boom"
import {
	type AuthSqlClient,
	type AuthSqlRow,
	deserializeCredsPayload,
	flushAllActivePostgresAuth,
	PostgresAuth,
	reviveSignalKeyValue,
	toSafeSignalKey,
	usePostgresAuthState,
} from "@modules/baileys/auth"
import {
	handleConnectionClose,
	requestPairingCode,
} from "@modules/baileys/handlers/connection.handler"
import { handleMessagesUpsert } from "@modules/baileys/handlers/message.handler"
import type { AgentSession } from "@modules/baileys/types"
import {
	createBaileysLogger,
	forwardBaileysPinoRecord,
} from "@modules/baileys/utils/baileysLogger"
import { getOrFetchGroupMetadata } from "@modules/baileys/utils/groupHelper"
import {
	resolveStoredProtoMessage,
	storeCachedMessage,
} from "@modules/baileys/utils/interactiveMessages"
import { agentRepository } from "@repositories/agent.repository"
import { messageRepository } from "@repositories/message.repository"
import { analytics } from "@services/analytics"
import { commandLoader } from "@services/commandLoader"
import { wsManager } from "@services/wsManager"
import { inferSemanticErrorName, logger } from "@utils/logger"
import {
	DisconnectReason,
	type GroupMetadata,
	initAuthCreds,
	makeCacheableSignalKeyStore,
	proto,
	type WAMessage,
	WAMessageStubType,
	type WASocket,
} from "baileys"

/**
 * Normalizes multi-line tagged template SQL for pattern matching in unit tests.
 */
function flattenSql(strings: TemplateStringsArray): string {
	return strings.join("?").replace(/\s+/g, " ").trim().toLowerCase()
}

/**
 * Parses PostgreSQL `{"a","b"}` text array literals used in `ANY($1::text[])`.
 */
function parsePgTextArray(literal: string): string[] {
	const inner = literal.replace(/^\{|\}$/g, "")
	if (!inner) return []
	return inner
		.split(",")
		.map((part) =>
			part
				.trim()
				.replace(/^"|"$/g, "")
				.replace(/\\"/g, '"')
				.replace(/\\\\/g, "\\"),
		)
}

/**
 * In-memory PostgreSQL double simulating `auth.credentials` and `auth.keys`
 * with configurable per-operation write delays to expose race conditions.
 */
class MockAuthDatabase {
	credentials = new Map<string, string>()
	keys = new Map<string, string>()
	delayMsProvider: (op: string, keyId?: string) => number = () => 0
	writeOrder: string[] = []

	createClient(): AuthSqlClient {
		const execute = async (
			strings: TemplateStringsArray,
			...values: unknown[]
		): Promise<AuthSqlRow[]> => {
			const queryText = flattenSql(strings)

			if (queryText.startsWith("select creds from auth.credentials")) {
				const agentId = String(values[0])
				const credsJson = this.credentials.get(agentId)
				return credsJson !== undefined ? [{ creds: credsJson }] : []
			}

			if (queryText.startsWith("insert into auth.credentials")) {
				const agentId = String(values[0])
				const jsonStr = String(values[1])
				const delay = this.delayMsProvider("upsert_creds", agentId)
				if (delay > 0) await Bun.sleep(delay)
				this.credentials.set(agentId, jsonStr)
				this.writeOrder.push(`creds:${agentId}`)
				return []
			}

			if (queryText.startsWith("select key_id from auth.keys")) {
				const agentId = String(values[0])
				const likePattern = String(values[1])
				const unescaped = likePattern
					.replace(/%$/, "")
					.replace(/!([!%_])/g, "$1")
				const rows: AuthSqlRow[] = []
				for (const fullKey of this.keys.keys()) {
					const prefix = `${agentId}::`
					if (!fullKey.startsWith(prefix)) continue
					const keyId = fullKey.slice(prefix.length)
					if (keyId.startsWith(unescaped)) {
						rows.push({ key_id: keyId })
					}
				}
				return rows
			}

			if (queryText.startsWith("select key_id, value from auth.keys")) {
				const agentId = String(values[0])
				const keyIds = parsePgTextArray(String(values[1]))
				const rows: AuthSqlRow[] = []
				for (const keyId of keyIds) {
					const val = this.keys.get(`${agentId}::${keyId}`)
					if (val !== undefined) {
						rows.push({ key_id: keyId, value: val })
					}
				}
				return rows
			}

			if (
				queryText.startsWith("delete from auth.keys") &&
				queryText.includes("any(")
			) {
				const agentId = String(values[0])
				const keyIds = parsePgTextArray(String(values[1]))
				const delay = this.delayMsProvider("delete_keys", keyIds.join(","))
				if (delay > 0) await Bun.sleep(delay)
				for (const keyId of keyIds) {
					this.keys.delete(`${agentId}::${keyId}`)
					this.writeOrder.push(`del:${keyId}`)
				}
				return []
			}

			if (queryText.startsWith("delete from auth.credentials")) {
				this.credentials.delete(String(values[0]))
				return []
			}

			if (queryText.startsWith("delete from auth.keys")) {
				const agentId = String(values[0])
				for (const fullKey of Array.from(this.keys.keys())) {
					if (fullKey.startsWith(`${agentId}::`)) {
						this.keys.delete(fullKey)
					}
				}
				return []
			}

			if (queryText.startsWith("insert into auth.keys")) {
				const agentId = String(values[0])
				const keyId = String(values[1])
				const jsonStr = String(values[2])
				const delay = this.delayMsProvider("upsert_key", keyId)
				if (delay > 0) await Bun.sleep(delay)
				this.keys.set(`${agentId}::${keyId}`, jsonStr)
				this.writeOrder.push(`set:${keyId}`)
				return []
			}

			throw new Error(`Unexpected SQL in MockAuthDatabase: ${queryText}`)
		}

		return {
			query: execute,
			begin: async (fn) => {
				await fn(execute)
			},
		}
	}
}

const restoreFns: Array<() => void> = []

afterEach(() => {
	while (restoreFns.length > 0) {
		restoreFns.pop()?.()
	}
})

describe("PostgresAuth Restart Durability & Key Hydration", () => {
	it("persists keys.set durably before resolving so immediate restart recovers Signal state", async () => {
		const mockDb = new MockAuthDatabase()
		const db = mockDb.createClient()

		const auth1 = await PostgresAuth.init("agent_durable", db)
		const ratchetBuf = Buffer.from([1, 2, 3, 4, 5, 6])

		await auth1.keys.set({
			session: { "628111111111@s.whatsapp.net": ratchetBuf },
			"sender-key": { "120363000@g.us::628111111111": Buffer.from("sender-k") },
		})

		// Immediately persisted inside DB before closing
		expect(
			mockDb.keys.has(
				`agent_durable::${toSafeSignalKey("session", "628111111111@s.whatsapp.net")}`,
			),
		).toBe(true)

		// Fresh instance simulating process restart after PM2 reload
		const auth2 = await PostgresAuth.init("agent_durable", db)
		const sessions = await auth2.keys.get("session", [
			"628111111111@s.whatsapp.net",
		])
		const senderKeys = await auth2.keys.get("sender-key", [
			"120363000@g.us::628111111111",
		])

		expect(Buffer.from(sessions["628111111111@s.whatsapp.net"] ?? [])).toEqual(
			ratchetBuf,
		)
		expect(
			Buffer.from(senderKeys["120363000@g.us::628111111111"] ?? []).toString(),
		).toBe("sender-k")

		await auth1.close()
		await auth2.close()
	})

	it("prevents deleted key resurrection while SQL DELETE is in flight and allows later writes", async () => {
		const mockDb = new MockAuthDatabase()
		const db = mockDb.createClient()

		const auth = await PostgresAuth.init("agent_tombstone", db)
		await auth.keys.set({
			session: { "628222@s.whatsapp.net": Buffer.from("stale-session") },
		})

		// Slow down DB DELETE to simulate race window
		mockDb.delayMsProvider = (op) => (op === "delete_keys" ? 30 : 0)

		const deletePromise = auth.keys.set({
			session: { "628222@s.whatsapp.net": null },
		})

		// Concurrent get must wait/respect tombstone and never resurrect stale DB value
		const duringDelete = await auth.keys.get("session", [
			"628222@s.whatsapp.net",
		])
		expect(duringDelete["628222@s.whatsapp.net"]).toBeUndefined()

		await deletePromise
		mockDb.delayMsProvider = () => 0

		// Fresh instance after delete also sees empty session
		const authAfterRestart = await PostgresAuth.init("agent_tombstone", db)
		const afterRestart = await authAfterRestart.keys.get("session", [
			"628222@s.whatsapp.net",
		])
		expect(afterRestart["628222@s.whatsapp.net"]).toBeUndefined()

		// Writing a replacement clears tombstone cleanly
		await auth.keys.set({
			session: { "628222@s.whatsapp.net": Buffer.from("fresh-session") },
		})
		const replaced = await auth.keys.get("session", ["628222@s.whatsapp.net"])
		expect(
			Buffer.from(replaced["628222@s.whatsapp.net"] ?? []).toString(),
		).toBe("fresh-session")

		await auth.close()
		await authAfterRestart.close()
	})

	it("serializes concurrent key updates and credential saves without out-of-order overwrites", async () => {
		const mockDb = new MockAuthDatabase()
		const db = mockDb.createClient()

		let firstWriteSlow = true
		mockDb.delayMsProvider = (op) => {
			if (op === "upsert_key" && firstWriteSlow) {
				firstWriteSlow = false
				return 35
			}
			if (op === "upsert_creds") {
				return 15
			}
			return 0
		}

		const { state, saveCreds, authInstance } = await usePostgresAuthState(
			"agent_concurrent",
			db,
		)

		// Simulate overlapping ratchet advances + cred updates
		const p1 = state.keys.set({
			session: { "peer@s.whatsapp.net": Buffer.from("ratchet-v1") },
		})
		const p2 = state.keys.set({
			session: { "peer@s.whatsapp.net": Buffer.from("ratchet-v2") },
		})

		state.creds.nextPreKeyId = 10
		const c1 = saveCreds()
		state.creds.nextPreKeyId = 45
		state.creds.registered = true
		const c2 = saveCreds()

		await Promise.all([p1, p2, c1, c2])
		await flushAllActivePostgresAuth()

		const restarted = await PostgresAuth.init("agent_concurrent", db)
		const revived = await restarted.keys.get("session", ["peer@s.whatsapp.net"])

		expect(Buffer.from(revived["peer@s.whatsapp.net"] ?? []).toString()).toBe(
			"ratchet-v2",
		)
		expect(restarted.creds.nextPreKeyId).toBe(45)
		expect(restarted.creds.registered).toBe(true)

		await authInstance.close()
		await restarted.close()
	})

	it("hydrates app-state-sync-key as protobuf bytes and preserves scalar lid-mapping strings", async () => {
		const mockDb = new MockAuthDatabase()
		const db = mockDb.createClient()

		const auth1 = await PostgresAuth.init("agent_sync_key", db)
		const cacheStore1 = makeCacheableSignalKeyStore(
			auth1.state.keys,
			createBaileysLogger("agent_sync_key", { log: () => {} }),
		)

		const syncKeyData = proto.Message.AppStateSyncKeyData.create({
			keyData: Buffer.alloc(32, 9),
			fingerprint: { rawId: 77, currentIndex: 2, deviceIndexes: [0] },
			timestamp: 1_760_000_000,
		})

		await cacheStore1.set({
			"app-state-sync-key": { AAAAAQA: syncKeyData },
			"lid-mapping": {
				"628555000111": "234567890123",
				"234567890123_reverse": "628555000111",
			},
		})
		await auth1.close()

		// Simulate Bun.SQL auto-parsing JSONB on scalar lid-mapping and objects on sync key
		const rawSyncObj = JSON.parse(
			mockDb.keys.get("agent_sync_key::app-state-sync-key-AAAAAQA") ?? "{}",
		)
		const revivedKey = reviveSignalKeyValue("app-state-sync-key", rawSyncObj)
		expect(revivedKey?.keyData).toBeInstanceOf(Uint8Array)
		expect(revivedKey?.keyData?.length).toBe(32)

		// Unquoted scalar strings returned from Bun.SQL jsonb must remain strings
		expect(reviveSignalKeyValue("lid-mapping", "628555000111")).toBe(
			"628555000111",
		)
		expect(reviveSignalKeyValue("lid-mapping", '"234567890123"')).toBe(
			"234567890123",
		)

		const auth2 = await PostgresAuth.init("agent_sync_key", db)
		const cacheStore2 = makeCacheableSignalKeyStore(
			auth2.state.keys,
			createBaileysLogger("agent_sync_key", { log: () => {} }),
		)
		const loadedSync = await cacheStore2.get("app-state-sync-key", ["AAAAAQA"])
		const loadedLid = await cacheStore2.get("lid-mapping", ["628555000111"])

		expect(loadedSync.AAAAAQA?.keyData).toBeInstanceOf(Uint8Array)
		expect(Buffer.from(loadedSync.AAAAAQA?.keyData ?? [])).toEqual(
			Buffer.alloc(32, 9),
		)
		expect(loadedLid["628555000111"]).toBe("234567890123")

		const rawCreds = initAuthCreds()
		const revivedCreds = deserializeCredsPayload(
			JSON.parse(JSON.stringify(rawCreds)),
		)
		expect(revivedCreds.registrationId).toBe(rawCreds.registrationId)

		await auth2.close()
	})

	it("isolates corrupt auth key JSON rows without aborting remaining keys in batch", async () => {
		const warnOrErrSpy = spyOn(logger, "error").mockImplementation(() => {})
		restoreFns.push(() => warnOrErrSpy.mockRestore())

		const mockDb = new MockAuthDatabase()
		const db = mockDb.createClient()

		const auth = await PostgresAuth.init("agent_corrupt", db)
		await auth.keys.set({
			session: { "valid@s.whatsapp.net": Buffer.from("good-session") },
		})

		// Inject a malformed row directly into DB and drop in-memory cache via fresh init
		mockDb.keys.set(
			"agent_corrupt::session-broken@s.whatsapp.net",
			"{invalid-json",
		)

		const authReloaded = await PostgresAuth.init("agent_corrupt", db)
		const loaded = await authReloaded.keys.get("session", [
			"broken@s.whatsapp.net",
			"valid@s.whatsapp.net",
		])

		expect(loaded["broken@s.whatsapp.net"]).toBeUndefined()
		expect(Buffer.from(loaded["valid@s.whatsapp.net"] ?? []).toString()).toBe(
			"good-session",
		)
		expect(warnOrErrSpy).toHaveBeenCalled()

		await auth.close()
		await authReloaded.close()
	})

	it("persists message-secret records, enumerates IDs via listIds, and clears keys without wiping credentials", async () => {
		const mockDb = new MockAuthDatabase()
		const db = mockDb.createClient()

		const auth1 = await PostgresAuth.init("agent_secrets", db)
		const authOther = await PostgresAuth.init("agent_other", db)
		const secretBytes = Uint8Array.from({ length: 32 }, (_, i) => i + 1)

		await auth1.keys.set({
			"message-secret": {
				"120363000%40g.us_628111%40s.whatsapp.net_MSG1": {
					secret: secretBytes,
					timestampS: 1_700_000_000,
				},
				"120363000%40g.us_628111%40s.whatsapp.net_MSG2": {
					secret: Buffer.from(secretBytes).reverse(),
					timestampS: 1_700_000_100,
					expiresAtS: 1_700_086_500,
				},
			},
			session: {
				"628111@s.whatsapp.net": Buffer.from("keep-or-clear-test"),
			},
		})
		await authOther.keys.set({
			"message-secret": {
				"999999%40s.whatsapp.net_999999%40s.whatsapp.net_OTHER": {
					secret: secretBytes,
				},
			},
		})

		// Delete MSG2 and ensure listIds skips it while keeping agent_other isolated
		await auth1.keys.set({
			"message-secret": {
				"120363000%40g.us_628111%40s.whatsapp.net_MSG2": null,
			},
		})

		const auth2 = await PostgresAuth.init("agent_secrets", db)
		const cacheStore2 = makeCacheableSignalKeyStore(
			auth2.state.keys,
			createBaileysLogger("agent_secrets", { log: () => {} }),
		)

		const enumeratedIds: string[] = []
		if (cacheStore2.listIds) {
			for await (const id of cacheStore2.listIds("message-secret")) {
				enumeratedIds.push(id)
			}
		}
		expect(enumeratedIds).toEqual([
			"120363000%40g.us_628111%40s.whatsapp.net_MSG1",
		])

		const loadedSecrets = await cacheStore2.get("message-secret", [
			"120363000%40g.us_628111%40s.whatsapp.net_MSG1",
		])
		const loadedRec =
			loadedSecrets["120363000%40g.us_628111%40s.whatsapp.net_MSG1"]
		expect(loadedRec?.secret).toBeInstanceOf(Uint8Array)
		expect(Buffer.from(loadedRec?.secret ?? [])).toEqual(
			Buffer.from(secretBytes),
		)
		expect(loadedRec?.timestampS).toBe(1_700_000_000)

		// keys.clear() deletes auth.keys for agent_secrets without deleting auth.credentials or agent_other keys
		await cacheStore2.clear?.()
		expect(mockDb.credentials.has("agent_secrets")).toBe(true)
		expect(
			mockDb.keys.has(
				"agent_other::message-secret-999999%40s.whatsapp.net_999999%40s.whatsapp.net_OTHER",
			),
		).toBe(true)

		const afterClearIds: string[] = []
		if (cacheStore2.listIds) {
			for await (const id of cacheStore2.listIds("message-secret")) {
				afterClearIds.push(id)
			}
		}
		expect(afterClearIds).toEqual([])

		await auth1.close()
		await auth2.close()
		await authOther.close()
	})
})

describe("Baileys Logger Bridge & Semantic Telemetry", () => {
	it("routes warn and error records from Pino stream into Hoshino sink while keeping info muted", () => {
		const calls: Array<{
			source: string
			message: string
			level: string
			errName?: string
		}> = []

		const sink = {
			log(
				source: string,
				message: string | object | Error,
				level = "info",
				extraError?: unknown,
			) {
				calls.push({
					source,
					message: String(message),
					level,
					errName: extraError instanceof Error ? extraError.name : undefined,
				})
			},
		}

		const baileysLogger = createBaileysLogger("agent_alpha", sink, "warn")
		baileysLogger.info("should stay filtered")
		baileysLogger
			.child({ class: "recv" })
			.warn(
				{ from: "62812@s.whatsapp.net", msgId: "MSG-1" },
				"failed to decrypt message",
			)

		// Direct record forwarding for Pino error and benign close downgrade
		forwardBaileysPinoRecord(
			"agent_alpha",
			{
				level: 50,
				class: "tx",
				msg: "Session error",
				err: {
					type: "MessageCounterError",
					message: "Key used already or never filled",
				},
			},
			sink,
		)
		forwardBaileysPinoRecord(
			"agent_alpha",
			{ level: 50, class: "baileys", msg: "Connection Closed" },
			sink,
		)

		expect(calls.length).toBe(3)
		expect(calls[0]?.source).toBe("/modules/baileys/recv")
		expect(calls[0]?.level).toBe("warn")
		expect(calls[0]?.message).toContain("[agent_alpha]")
		expect(calls[0]?.message).toContain("from=62812@s.whatsapp.net")

		expect(calls[1]?.level).toBe("error")
		expect(calls[1]?.errName).toBe("MessageCounterError")
		expect(
			inferSemanticErrorName(calls[1]?.message ?? "", calls[1]?.source ?? ""),
		).toBe("SignalSessionError")

		// Benign close noise downgraded cleanly to warn
		expect(calls[2]?.level).toBe("warn")
	})

	it("classifies app-state patch and Signal errors distinctly from viewonce media errors", () => {
		expect(
			inferSemanticErrorName(
				"Invalid patch mac while decoding critical_block",
				"/modules/baileys/syncd",
			),
		).toBe("AppStateSyncError")
		expect(
			inferSemanticErrorName(
				"failed to decrypt message: Bad MAC",
				"/modules/baileys/recv",
			),
		).toBe("SignalSessionError")
		expect(
			inferSemanticErrorName(
				"Failed viewonce media decrypt: Bad MAC",
				"/commands/waifuImages/viewonce.ts",
			),
		).toBe("MediaDecryptionError")
	})
})

describe("Group Metadata Timeout, Deduplication & Negative Cooldown", () => {
	it("deduplicates concurrent calls, bounds timeouts, and isolates cooldown per socket", async () => {
		const cache = new NodeCache({ stdTTL: 60, useClones: false })

		let slowCalls = 0
		const hangingSock = {
			groupMetadata: async () => {
				slowCalls++
				await Bun.sleep(150)
				return undefined
			},
		} as unknown as WASocket

		// Parallel queries share a single in-flight call and fail fast at timeoutMs=25
		const [r1, r2] = await Promise.all([
			getOrFetchGroupMetadata(hangingSock, "1203631@g.us", cache, 25),
			getOrFetchGroupMetadata(hangingSock, "1203631@g.us", cache, 25),
		])
		expect(r1).toBeUndefined()
		expect(r2).toBeUndefined()
		expect(slowCalls).toBe(1)

		// Immediate follow-up hits negative cooldown without calling hangingSock again
		const r3 = await getOrFetchGroupMetadata(
			hangingSock,
			"1203631@g.us",
			cache,
			25,
		)
		expect(r3).toBeUndefined()
		expect(slowCalls).toBe(1)

		// Separate socket instance is not blocked by first socket's cooldown
		let healthyCalls = 0
		const healthySock = {
			groupMetadata: async (jid: string) => {
				healthyCalls++
				return {
					id: jid,
					subject: "Abydos",
					participants: [],
				} as unknown as GroupMetadata
			},
		} as unknown as WASocket

		const healthyMeta = await getOrFetchGroupMetadata(
			healthySock,
			"1203631@g.us",
			cache,
			50,
		)
		expect(healthyCalls).toBe(1)
		expect(healthyMeta?.subject).toBe("Abydos")
	})
})

describe("Handlers Isolation & Socket Identity Guards", () => {
	it("logs CIPHERTEXT stubs and isolates message failures so later messages still process", async () => {
		const warnSpy = spyOn(logger, "warn").mockImplementation(() => {})
		const errorSpy = spyOn(logger, "error").mockImplementation(() => {})
		let saveAttempts = 0
		const saveSpy = spyOn(messageRepository, "saveMessage").mockImplementation(
			async () => {
				saveAttempts++
				if (saveAttempts === 1) {
					throw new Error("Simulated transient DB write failure")
				}
			},
		)
		const broadcastSpy = spyOn(wsManager, "broadcast").mockImplementation(
			() => {},
		)
		const trackSpy = spyOn(analytics, "track").mockImplementation(() => {})
		const execSpy = spyOn(commandLoader, "executeMessage").mockImplementation(
			async () => {},
		)
		restoreFns.push(
			() => warnSpy.mockRestore(),
			() => errorSpy.mockRestore(),
			() => saveSpy.mockRestore(),
			() => broadcastSpy.mockRestore(),
			() => trackSpy.mockRestore(),
			() => execSpy.mockRestore(),
		)

		const fakeSock = {
			user: { id: "628000@s.whatsapp.net", name: "Hoshino" },
		} as unknown as WASocket

		await handleMessagesUpsert(
			{
				type: "notify",
				messages: [
					{
						key: { remoteJid: "628111@s.whatsapp.net", id: "STUB-1" },
						messageStubType: WAMessageStubType.CIPHERTEXT,
						messageStubParameters: ["MessageCounterError"],
					},
					{
						key: { remoteJid: "628111@s.whatsapp.net", id: "MSG-FAIL" },
						message: { conversation: "hello broken" },
						pushName: "Sensei",
					},
					{
						key: { remoteJid: "628111@s.whatsapp.net", id: "MSG-OK" },
						message: { conversation: ".ping" },
						pushName: "Sensei",
					},
				],
			},
			{
				sock: fakeSock,
				safeAgentId: "hoshino",
				groupCache: new NodeCache(),
				messageStore: new Map(),
				baileysLogger: createBaileysLogger("hoshino", { log: () => {} }),
			},
		)

		expect(warnSpy).toHaveBeenCalledTimes(1)
		expect(errorSpy).toHaveBeenCalledTimes(1)
		expect(saveAttempts).toBe(2)
		expect(broadcastSpy).toHaveBeenCalledTimes(1)
		expect(execSpy).toHaveBeenCalledTimes(1)
	})

	it("ignores late close events from a superseded socket so the live socket stays intact", async () => {
		const warnSpy = spyOn(logger, "warn").mockImplementation(() => {})
		restoreFns.push(() => warnSpy.mockRestore())

		const staleSock = { id: "stale" } as unknown as WASocket
		const liveSock = { id: "live" } as unknown as WASocket

		const sessions = new Map<string, WASocket>([["hoshino", liveSock]])
		const sessionInfo: AgentSession = {
			agentId: "hoshino",
			agentName: "Hoshino",
			status: "connected",
			socket: liveSock,
			updatedAt: new Date(),
		}

		let reconnectCount = 0
		await handleConnectionClose(
			{ error: new Error("late stale disconnect"), date: new Date() },
			{
				sock: staleSock,
				safeAgentId: "hoshino",
				agentName: "Hoshino",
				sessionInfo,
				sessions,
				isStopping: new Set(),
				reconnectAttempts: new Map(),
				consecutive405Attempts: new Map(),
				waVersion: [2, 3000, 102],
				clearSession: async () => {},
				onReconnect: async () => {
					reconnectCount++
				},
			},
		)

		expect(sessions.get("hoshino")).toBe(liveSock)
		expect(sessionInfo.status).toBe("connected")
		expect(reconnectCount).toBe(0)
		expect(warnSpy).toHaveBeenCalledTimes(1)
	})

	it("enforces fromMe isolation in resolveStoredProtoMessage while keeping pre-upgrade fallback", async () => {
		const store = new Map<string, WAMessage>()
		storeCachedMessage(store, "120363000@g.us", {
			key: {
				remoteJid: "120363000@g.us",
				id: "INCOMING_ID",
				fromMe: false,
			},
			message: { conversation: "hello from third party" },
		})
		storeCachedMessage(store, "120363000@g.us", {
			key: {
				remoteJid: "120363000@g.us",
				id: "OWN_ID",
				fromMe: true,
			},
			message: { conversation: "hello from agent" },
		})

		const blocked = await resolveStoredProtoMessage(
			"agent_test",
			"120363000@g.us",
			"INCOMING_ID",
			store,
			{ expectedFromMe: true, requireFromMe: true },
		)
		expect(blocked).toBeUndefined()

		const allowedOwn = await resolveStoredProtoMessage(
			"agent_test",
			"120363000@g.us",
			"OWN_ID",
			store,
			{ expectedFromMe: true, requireFromMe: true },
		)
		expect(allowedOwn?.conversation).toBe("hello from agent")

		const blockedReverse = await resolveStoredProtoMessage(
			"agent_test",
			"120363000@g.us",
			"OWN_ID",
			store,
			{ expectedFromMe: false },
		)
		expect(blockedReverse).toBeUndefined()

		const allowedThirdParty = await resolveStoredProtoMessage(
			"agent_test",
			"120363000@g.us",
			"INCOMING_ID",
			store,
			{ expectedFromMe: false },
		)
		expect(allowedThirdParty?.conversation).toBe("hello from third party")
	})

	it("stops reconnecting on 440 connectionReplaced without clearing DB auth session", async () => {
		const errorSpy = spyOn(logger, "error").mockImplementation(() => {})
		const upsertSpy = spyOn(
			agentRepository,
			"upsertAgentStatus",
		).mockImplementation(async () => {})
		const broadcastSpy = spyOn(wsManager, "broadcast").mockImplementation(
			() => {},
		)
		const trackSpy = spyOn(analytics, "track").mockImplementation(() => {})
		restoreFns.push(
			() => errorSpy.mockRestore(),
			() => upsertSpy.mockRestore(),
			() => broadcastSpy.mockRestore(),
			() => trackSpy.mockRestore(),
		)

		const sock = { id: "replaced-sock" } as unknown as WASocket
		const sessions = new Map<string, WASocket>([["hoshino", sock]])
		const sessionInfo: AgentSession = {
			agentId: "hoshino",
			agentName: "Hoshino",
			status: "connected",
			socket: sock,
			updatedAt: new Date(),
		}

		let clearCalls = 0
		let reconnectCalls = 0
		await handleConnectionClose(
			{
				error: new Boom("Stream Errored (conflict)", {
					statusCode: DisconnectReason.connectionReplaced,
				}),
				date: new Date(),
			},
			{
				sock,
				safeAgentId: "hoshino",
				agentName: "Hoshino",
				sessionInfo,
				sessions,
				isStopping: new Set(),
				reconnectAttempts: new Map([["hoshino", 2]]),
				consecutive405Attempts: new Map(),
				waVersion: [2, 3000, 102],
				clearSession: async () => {
					clearCalls++
				},
				onReconnect: async () => {
					reconnectCalls++
				},
			},
		)

		expect(clearCalls).toBe(0)
		expect(reconnectCalls).toBe(0)
		expect(sessionInfo.status).toBe("disconnected")
		expect(broadcastSpy).toHaveBeenCalledWith({
			type: "status_change",
			agentId: "hoshino",
			payload: { status: "disconnected", reason: "connection_replaced" },
		})
	})

	it("surfaces requestPairingCode server rejections over status broadcast in Baileys 7.2.0", async () => {
		const errorSpy = spyOn(logger, "error").mockImplementation(() => {})
		const upsertSpy = spyOn(
			agentRepository,
			"upsertAgentStatus",
		).mockImplementation(async () => {})
		const broadcastSpy = spyOn(wsManager, "broadcast").mockImplementation(
			() => {},
		)
		restoreFns.push(
			() => errorSpy.mockRestore(),
			() => upsertSpy.mockRestore(),
			() => broadcastSpy.mockRestore(),
		)

		const sessionInfo: AgentSession = {
			agentId: "hoshino",
			agentName: "Hoshino",
			phoneNumber: "628123456789",
			status: "connecting",
			updatedAt: new Date(),
		}
		const failingSock = {
			requestPairingCode: async () => {
				throw new Boom("rate-overlimit", { statusCode: 429 })
			},
		} as unknown as WASocket

		await requestPairingCode(
			failingSock,
			"hoshino",
			"Hoshino",
			"+62 812-3456-789",
			sessionInfo,
			new Set(),
		)

		expect(sessionInfo.status).toBe("disconnected")
		expect(broadcastSpy).toHaveBeenCalledWith({
			type: "status_change",
			agentId: "hoshino",
			payload: { status: "disconnected", reason: "rate-overlimit" },
		})
	})

	it("skips command dispatch and DB timeline persistence for incoming group status messages", async () => {
		const findAgentSpy = spyOn(
			agentRepository,
			"findAgentByIdCached",
		).mockImplementation(async () => null)
		const saveSpy = spyOn(messageRepository, "saveMessage").mockImplementation(
			async () => {},
		)
		const execSpy = spyOn(commandLoader, "executeMessage").mockImplementation(
			async () => {},
		)
		restoreFns.push(
			() => findAgentSpy.mockRestore(),
			() => saveSpy.mockRestore(),
			() => execSpy.mockRestore(),
		)

		const fakeSock = {
			user: { id: "628000@s.whatsapp.net", name: "Hoshino" },
		} as unknown as WASocket

		await handleMessagesUpsert(
			{
				type: "notify",
				messages: [
					{
						key: {
							remoteJid: "120363000@g.us",
							participant: "628111@s.whatsapp.net",
							id: "GRP-STATUS-1",
							fromMe: false,
						},
						isGroupStatus: true,
						statusKind: "group",
						message: { conversation: ".ping" },
					},
				],
			},
			{
				sock: fakeSock,
				safeAgentId: "hoshino",
				groupCache: new NodeCache(),
				messageStore: new Map(),
				baileysLogger: createBaileysLogger("hoshino", { log: () => {} }),
			},
		)

		expect(saveSpy).toHaveBeenCalledTimes(0)
		expect(execSpy).toHaveBeenCalledTimes(0)
	})
})
