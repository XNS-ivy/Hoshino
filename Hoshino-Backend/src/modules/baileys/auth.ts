import fs from "node:fs"
import path from "node:path"
import { sql } from "@utils/db"
import { logger } from "@utils/logger"
import type {
	AuthenticationCreds,
	AuthenticationState,
	SignalDataSet,
	SignalDataTypeMap,
} from "baileys"
import { BufferJSON, initAuthCreds, proto } from "baileys"
import NodeCache from "node-cache"

export class ImprovedAuth {
	private baseDir: string
	private credsPath: string
	private keyDirPath: string
	private cache: NodeCache
	private creds: AuthenticationCreds
	private timers: Record<string, ReturnType<typeof setTimeout>> = {}

	constructor(baseDir: `./${string}` | string = "./auth") {
		this.baseDir = baseDir
		this.credsPath = path.join(this.baseDir, "creds.json")
		this.keyDirPath = path.join(this.baseDir, "keys")

		fs.mkdirSync(this.keyDirPath, { recursive: true })
		this.cache = new NodeCache({
			stdTTL: 1800,
			checkperiod: 600,
			useClones: false,
			deleteOnExpire: true,
		})
		this.creds = this.loadAuth(this.credsPath) || initAuthCreds()
	}

	get keysDir() {
		return this.keyDirPath
	}

	private sanitizeFileName(name: string) {
		return name.replace(/[:<>"/\\|?*]/g, "_")
	}

	private loadAuth(file: string) {
		try {
			if (fs.existsSync(file)) {
				const parsed = JSON.parse(
					fs.readFileSync(file, "utf-8"),
					BufferJSON.reviver,
				)
				if (parsed) return parsed
			}
		} catch (e) {
			logger.error("/modules/baileys/auth.ts", `Failed to read ${file}: ${e}`)
		}
		return null
	}

	private saveJSON(file: string, data: unknown) {
		fs.mkdirSync(path.dirname(file), { recursive: true })
		fs.writeFileSync(
			`${file}.tmp`,
			JSON.stringify(data, BufferJSON.replacer, 2),
		)
		fs.renameSync(`${file}.tmp`, file)
	}

	private saveAuth(file: string, data: unknown) {
		try {
			const baseName = this.sanitizeFileName(path.basename(file))
			const safeFile = path.join(path.dirname(file), baseName)
			fs.writeFileSync(
				`${safeFile}.tmp`,
				JSON.stringify(data, BufferJSON.replacer, 2),
			)
			fs.renameSync(`${safeFile}.tmp`, safeFile)
		} catch {
			logger.error("/modules/baileys/auth.ts", "Failed to save file")
		}
	}

	private deleteFile(file: string) {
		try {
			if (fs.existsSync(file)) fs.unlinkSync(file)
		} catch {
			/* ignore */
		}
	}

	private isNullLike(v: unknown) {
		return v === null || v === undefined
	}

	saveCreds = async (): Promise<void> => {
		try {
			this.saveAuth(this.credsPath, this.creds)
		} catch (e) {
			logger.error("/modules/baileys/auth.ts", `Failed to save creds: ${e}`)
		}
	}

	keys: AuthenticationState["keys"] = {
		get: async <T extends keyof SignalDataTypeMap>(type: T, ids: string[]) => {
			const result: Partial<Record<string, SignalDataTypeMap[T]>> = {}

			for (const id of ids) {
				const safeKey = `${String(type)}-${id}`.replace(/[:<>"/\\|?*]/g, "_")
				let value = this.cache.get<SignalDataTypeMap[T]>(safeKey)

				const file = path.join(this.keysDir, `${safeKey}.json`)
				if (!value && fs.existsSync(file)) {
					try {
						value = JSON.parse(
							fs.readFileSync(file, "utf-8"),
							BufferJSON.reviver,
						) as SignalDataTypeMap[T]
					} catch {
						/* ignore */
					}
					if (value) this.cache.set(safeKey, value)
				}

				if (value !== undefined) {
					result[id] = value
				}
			}
			return result as Record<string, SignalDataTypeMap[T]>
		},

		set: async (data: SignalDataSet) => {
			for (const type of Object.keys(data) as (keyof SignalDataSet)[]) {
				const sub = data[type] as SignalDataSet[typeof type]
				if (!sub || typeof sub !== "object") {
					continue
				}

				for (const id of Object.keys(sub)) {
					const value = (sub as Record<string, unknown>)[id]
					const safeKey = `${String(type)}-${id}`.replace(/[:<>"/\\|?*]/g, "_")
					const file = path.join(this.keysDir, `${safeKey}.json`)

					if (this.isNullLike(value)) {
						this.cache.del(safeKey)
						this.deleteFile(file)
						continue
					}

					this.cache.set(safeKey, value)

					const timerKey = `_save_${safeKey}`
					clearTimeout(this.timers[timerKey])
					this.timers[timerKey] = setTimeout(() => {
						try {
							this.saveJSON(file, value)
						} catch {
							logger.error(
								"/modules/baileys/auth.ts",
								`Failed to save key ${safeKey}`,
							)
						}
					}, 0)
				}
			}
		},

		listIds: <T extends keyof SignalDataTypeMap>(type: T) => {
			const self = this
			return (async function* () {
				const safePrefix = toSafeSignalPrefix(String(type))
				const yielded = new Set<string>()
				try {
					const files = await fs.promises.readdir(self.keysDir).catch(() => [])
					for (const file of files) {
						if (!file.endsWith(".json") || !file.startsWith(safePrefix)) {
							continue
						}
						const id = file.slice(safePrefix.length, -".json".length)
						if (!id || yielded.has(id)) continue
						yielded.add(id)
						yield id
					}
				} catch {
					/* ignore directory listing failure */
				}
				for (const cachedKey of self.cache.keys()) {
					if (
						!cachedKey.startsWith(safePrefix) ||
						self.cache.get(cachedKey) === undefined
					) {
						continue
					}
					const id = cachedKey.slice(safePrefix.length)
					if (!id || yielded.has(id)) continue
					yielded.add(id)
					yield id
				}
			})()
		},
	}

	get state(): AuthenticationState {
		return {
			creds: this.creds,
			keys: this.keys,
		}
	}
}

/**
 * PostgreSQL-backed Auth state implementation for Baileys multi-instance support.
 */
export type AuthSqlRow = Record<string, unknown>

export type AuthSqlQueryExecutor = (
	strings: TemplateStringsArray,
	...values: unknown[]
) => Promise<AuthSqlRow[]>

export interface AuthSqlClient {
	query: AuthSqlQueryExecutor
	begin?: (fn: (tx: AuthSqlQueryExecutor) => Promise<void>) => Promise<void>
}

const defaultAuthSqlClient: AuthSqlClient = {
	query: (strings, ...values) =>
		sql(strings, ...values) as Promise<AuthSqlRow[]>,
	begin: (fn) =>
		sql.begin(async (tx) => {
			await fn(
				(strings, ...values) => tx(strings, ...values) as Promise<AuthSqlRow[]>,
			)
		}),
}

/**
 * Normalizes a Baileys signal store `(type, id)` tuple into the safe `key_id`
 * format stored in `auth.keys`.
 */
export function toSafeSignalKey(type: string, id: string): string {
	return `${String(type)}-${id}`.replace(/[:<>"/\\|?*]/g, "_")
}

/**
 * Computes the `auth.keys.key_id` prefix for all entries of a given `SignalDataType`.
 */
export function toSafeSignalPrefix(type: string): string {
	return `${String(type)}-`.replace(/[:<>"/\\|?*]/g, "_")
}

/**
 * Escapes SQL LIKE wildcards (`%`, `_`) and the custom `!` escape token.
 */
function escapeSqlLikePattern(raw: string): string {
	return raw.replace(/[!%_]/g, (ch) => `!${ch}`)
}

/**
 * Formats a string list into a PostgreSQL `text[]` literal for `= ANY(...)`.
 */
function toPgTextArrayLiteral(values: string[]): string {
	return `{${values.map((val) => `"${val.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`).join(",")}}`
}

/**
 * Deserializes persisted Baileys `AuthenticationCreds` from JSONB text or
 * auto-parsed JS objects while restoring Buffer instances via `BufferJSON`.
 */
export function deserializeCredsPayload(raw: unknown): AuthenticationCreds {
	const jsonStr = typeof raw === "string" ? raw : JSON.stringify(raw)
	return JSON.parse(jsonStr, BufferJSON.reviver) as AuthenticationCreds
}

/**
 * Revives a persisted `auth.keys` JSONB value back into the expected Baileys
 * Signal key structure, ensuring protobuf `AppStateSyncKeyData` instances and
 * scalar `lid-mapping` strings remain intact across restarts.
 */
export function reviveSignalKeyValue<T extends keyof SignalDataTypeMap>(
	type: T,
	rawVal: unknown,
): SignalDataTypeMap[T] | undefined {
	if (rawVal === null || rawVal === undefined) {
		return undefined
	}

	let revived: unknown
	if (typeof rawVal === "string") {
		if (type === "lid-mapping") {
			if (rawVal.startsWith('"')) {
				const parsed = JSON.parse(rawVal, BufferJSON.reviver)
				revived = typeof parsed === "string" ? parsed : rawVal
			} else {
				revived = rawVal
			}
		} else {
			revived = JSON.parse(rawVal, BufferJSON.reviver)
		}
	} else if (type === "lid-mapping" && typeof rawVal === "number") {
		revived = String(rawVal)
	} else {
		revived = JSON.parse(JSON.stringify(rawVal), BufferJSON.reviver)
	}

	if (type === "app-state-sync-key" && revived && typeof revived === "object") {
		revived = proto.Message.AppStateSyncKeyData.fromObject(
			revived as Record<string, unknown>,
		)
	}

	return revived as SignalDataTypeMap[T]
}

/**
 * Durable PostgreSQL-backed Baileys `AuthenticationState` store with in-memory
 * `NodeCache` read-through, serialized key/credential writes, and delete-tombstone
 * guards that prevent stale session resurrection across rapid writes and restarts.
 */
export class PostgresAuth {
	private static activeInstances: Set<PostgresAuth> = new Set()

	public agentId: string
	public creds: AuthenticationCreds
	private db: AuthSqlClient
	private cache: NodeCache
	private tombstoneKeys: Set<string> = new Set()
	private keyWriteQueue: Promise<void> = Promise.resolve()
	private credsSaveQueue: Promise<void> = Promise.resolve()

	constructor(
		agentId: string,
		initialCreds: AuthenticationCreds,
		db: AuthSqlClient = defaultAuthSqlClient,
	) {
		this.agentId = agentId
		this.creds = initialCreds
		this.db = db
		this.cache = new NodeCache({
			stdTTL: 1800,
			checkperiod: 600,
			useClones: false,
			deleteOnExpire: true,
		})
		PostgresAuth.activeInstances.add(this)
	}

	static async flushAllActive(): Promise<void> {
		const instances = Array.from(PostgresAuth.activeInstances)
		if (instances.length === 0) return
		await Promise.allSettled(instances.map((instance) => instance.flush()))
	}

	static async init(
		agentId: string,
		db: AuthSqlClient = defaultAuthSqlClient,
	): Promise<PostgresAuth> {
		try {
			const rows = await db.query`
				SELECT creds FROM auth.credentials WHERE agent_id = ${agentId}
			`

			const firstCreds = rows[0]?.creds
			let creds: AuthenticationCreds
			if (rows.length > 0 && firstCreds) {
				creds = deserializeCredsPayload(firstCreds)
			} else {
				creds = initAuthCreds()
			}

			const instance = new PostgresAuth(agentId, creds, db)
			if (rows.length === 0) {
				await instance.saveCreds()
			}

			return instance
		} catch (error) {
			logger.error(
				"/modules/baileys/auth.ts",
				`Failed to initialize PostgresAuth for ${agentId}: ${error}`,
			)
			throw error
		}
	}

	saveCreds = async (): Promise<void> => {
		const queued = this.credsSaveQueue
			.catch(() => {})
			.then(async () => {
				try {
					const jsonStr = JSON.stringify(this.creds, BufferJSON.replacer)
					await this.db.query`
						INSERT INTO auth.credentials (agent_id, creds, updated_at)
						VALUES (${this.agentId}, ${jsonStr}::jsonb, CURRENT_TIMESTAMP)
						ON CONFLICT (agent_id)
						DO UPDATE SET creds = EXCLUDED.creds, updated_at = CURRENT_TIMESTAMP;
					`
				} catch (error) {
					logger.error(
						"/modules/baileys/auth.ts",
						`Failed to save creds to DB for ${this.agentId}: ${error}`,
					)
				}
			})

		this.credsSaveQueue = queued
		await queued
	}

	keys: AuthenticationState["keys"] = {
		get: async <T extends keyof SignalDataTypeMap>(type: T, ids: string[]) => {
			const result: Partial<Record<string, SignalDataTypeMap[T]>> = {}
			const missingSafeKeys: string[] = []
			const keyToIdMap: Record<string, string> = {}

			for (const id of ids) {
				const safeKey = toSafeSignalKey(String(type), id)
				keyToIdMap[safeKey] = id

				if (this.tombstoneKeys.has(safeKey)) {
					continue
				}

				const cachedValue = this.cache.get<SignalDataTypeMap[T]>(safeKey)
				if (cachedValue !== undefined) {
					result[id] = cachedValue
				} else {
					missingSafeKeys.push(safeKey)
				}
			}

			if (missingSafeKeys.length > 0) {
				// Wait for pending durable writes so concurrent get() never reads stale DB rows
				await this.keyWriteQueue.catch(() => {})

				const pendingFetchKeys: string[] = []
				for (const safeKey of missingSafeKeys) {
					const originalId = keyToIdMap[safeKey]
					if (!originalId || this.tombstoneKeys.has(safeKey)) {
						continue
					}

					const rechecked = this.cache.get<SignalDataTypeMap[T]>(safeKey)
					if (rechecked !== undefined) {
						result[originalId] = rechecked
					} else {
						pendingFetchKeys.push(safeKey)
					}
				}

				if (pendingFetchKeys.length > 0) {
					try {
						const pgArrayStr = toPgTextArrayLiteral(pendingFetchKeys)
						const rows = await this.db.query`
							SELECT key_id, value FROM auth.keys
							WHERE agent_id = ${this.agentId} AND key_id = ANY(${pgArrayStr}::text[])
						`

						for (const row of rows) {
							const safeKey = row.key_id as string | undefined
							if (!safeKey || this.tombstoneKeys.has(safeKey)) {
								continue
							}

							const originalId = keyToIdMap[safeKey]
							if (!originalId) {
								continue
							}

							// Preserve any newer value placed into cache while SQL SELECT was in flight
							const concurrentCached =
								this.cache.get<SignalDataTypeMap[T]>(safeKey)
							if (concurrentCached !== undefined) {
								result[originalId] = concurrentCached
								continue
							}

							try {
								const revivedVal = reviveSignalKeyValue(type, row.value)
								if (revivedVal !== undefined) {
									result[originalId] = revivedVal
									this.cache.set(safeKey, revivedVal)
								}
							} catch (parseErr) {
								logger.error(
									"/modules/baileys/auth.ts",
									`Skipping corrupt auth key ${safeKey} for ${this.agentId}: ${parseErr}`,
								)
							}
						}
					} catch (error) {
						logger.error(
							"/modules/baileys/auth.ts",
							`Failed to fetch keys from DB for ${this.agentId}: ${error}`,
						)
					}
				}
			}

			return result as Record<string, SignalDataTypeMap[T]>
		},

		set: async (data: SignalDataSet) => {
			const deletes = new Set<string>()
			const upserts = new Map<string, unknown>()

			for (const type of Object.keys(data) as (keyof SignalDataSet)[]) {
				const sub = data[type] as SignalDataSet[typeof type]
				if (!sub || typeof sub !== "object") {
					continue
				}

				for (const id of Object.keys(sub)) {
					const value = (sub as Record<string, unknown>)[id]
					const safeKey = toSafeSignalKey(String(type), id)

					if (value === null || value === undefined) {
						this.cache.del(safeKey)
						this.tombstoneKeys.add(safeKey)
						upserts.delete(safeKey)
						deletes.add(safeKey)
					} else {
						this.tombstoneKeys.delete(safeKey)
						this.cache.set(safeKey, value)
						deletes.delete(safeKey)
						upserts.set(safeKey, value)
					}
				}
			}

			if (deletes.size === 0 && upserts.size === 0) {
				return
			}

			const deleteList = Array.from(deletes)
			const queuedWrite = this.keyWriteQueue
				.catch(() => {})
				.then(() => this.persistKeyBatch(deleteList, upserts))

			this.keyWriteQueue = queuedWrite
			await queuedWrite
		},

		listIds: <T extends keyof SignalDataTypeMap>(type: T) => {
			const self = this
			return (async function* () {
				const safePrefix = toSafeSignalPrefix(String(type))
				const likePattern = `${escapeSqlLikePattern(safePrefix)}%`
				const yielded = new Set<string>()

				await self.keyWriteQueue.catch(() => {})

				try {
					const rows = await self.db.query`
						SELECT key_id FROM auth.keys
						WHERE agent_id = ${self.agentId}
						AND key_id LIKE ${likePattern} ESCAPE '!'
					`
					for (const row of rows) {
						const safeKey = row.key_id as string | undefined
						if (
							!safeKey?.startsWith(safePrefix) ||
							self.tombstoneKeys.has(safeKey)
						) {
							continue
						}
						const id = safeKey.slice(safePrefix.length)
						if (!id || yielded.has(id)) continue
						yielded.add(id)
						yield id
					}
				} catch (error) {
					logger.error(
						"/modules/baileys/auth.ts",
						`Failed listing key IDs for ${self.agentId} (${String(type)}): ${error}`,
					)
				}

				for (const safeKey of self.cache.keys()) {
					if (
						!safeKey.startsWith(safePrefix) ||
						self.tombstoneKeys.has(safeKey) ||
						self.cache.get(safeKey) === undefined
					) {
						continue
					}
					const id = safeKey.slice(safePrefix.length)
					if (!id || yielded.has(id)) continue
					yielded.add(id)
					yield id
				}
			})()
		},

		clear: async () => {
			const queuedClear = this.keyWriteQueue
				.catch(() => {})
				.then(async () => {
					this.cache.flushAll()
					this.tombstoneKeys.clear()
					try {
						await this.db.query`
							DELETE FROM auth.keys WHERE agent_id = ${this.agentId}
						`
					} catch (error) {
						logger.error(
							"/modules/baileys/auth.ts",
							`Failed clearing signal keys for ${this.agentId}: ${error}`,
						)
					}
				})

			this.keyWriteQueue = queuedClear
			await queuedClear
		},
	}

	private async persistKeyBatch(
		deleteKeys: string[],
		upsertEntries: Map<string, unknown>,
	): Promise<void> {
		if (deleteKeys.length === 0 && upsertEntries.size === 0) {
			return
		}

		const runBatch = async (exec: AuthSqlQueryExecutor) => {
			if (deleteKeys.length > 0) {
				const pgArrayStr = toPgTextArrayLiteral(deleteKeys)
				await exec`
					DELETE FROM auth.keys
					WHERE agent_id = ${this.agentId} AND key_id = ANY(${pgArrayStr}::text[])
				`
			}

			for (const [safeKey, value] of upsertEntries) {
				const jsonStr = JSON.stringify(value, BufferJSON.replacer)
				await exec`
					INSERT INTO auth.keys (agent_id, key_id, value, updated_at)
					VALUES (${this.agentId}, ${safeKey}, ${jsonStr}::jsonb, CURRENT_TIMESTAMP)
					ON CONFLICT (agent_id, key_id)
					DO UPDATE SET value = EXCLUDED.value, updated_at = CURRENT_TIMESTAMP;
				`
			}
		}

		try {
			if (this.db.begin) {
				await this.db.begin(runBatch)
			} else {
				await runBatch(this.db.query)
			}
		} catch (error) {
			logger.error(
				"/modules/baileys/auth.ts",
				`Failed to persist signal key batch to DB for ${this.agentId}: ${error}`,
			)
			throw error
		}
	}

	async flush(): Promise<void> {
		await Promise.allSettled([this.keyWriteQueue, this.credsSaveQueue])
	}

	async close(): Promise<void> {
		await this.flush()
		this.cache.flushAll()
		this.tombstoneKeys.clear()
		PostgresAuth.activeInstances.delete(this)
	}

	async clearSession(): Promise<void> {
		try {
			await Promise.allSettled([this.keyWriteQueue, this.credsSaveQueue])
			await this.db
				.query`DELETE FROM auth.credentials WHERE agent_id = ${this.agentId}`
			await this.db
				.query`DELETE FROM auth.keys WHERE agent_id = ${this.agentId}`
			this.cache.flushAll()
			this.tombstoneKeys.clear()
			PostgresAuth.activeInstances.delete(this)
			logger.system(
				"/modules/baileys/auth.ts",
				`Cleared DB auth session for agent ${this.agentId}`,
			)
		} catch (error) {
			logger.error(
				"/modules/baileys/auth.ts",
				`Failed to clear DB session for ${this.agentId}: ${error}`,
			)
		}
	}

	get state(): AuthenticationState {
		return {
			creds: this.creds,
			keys: this.keys,
		}
	}
}

/**
 * Helper function to flush all active PostgresAuth stores prior to shutdown.
 */
export async function flushAllActivePostgresAuth(): Promise<void> {
	await PostgresAuth.flushAllActive()
}

/**
 * Helper function to create PostgreSQL Auth state for a Baileys session.
 */
export async function usePostgresAuthState(
	agentId: string,
	db: AuthSqlClient = defaultAuthSqlClient,
) {
	const auth = await PostgresAuth.init(agentId, db)
	return {
		state: auth.state,
		saveCreds: auth.saveCreds,
		clearSession: () => auth.clearSession(),
		flush: () => auth.flush(),
		close: () => auth.close(),
		authInstance: auth,
	}
}
