import { afterAll, afterEach, describe, expect, test } from "bun:test"
import { mkdtempSync, rmSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import {
	createNonIcuTextDecoderCtor,
	getRuntimeVersionLabel,
	isAndroidContainerMode,
	resolveDataSubdir,
	sleepMs,
	type TextDecoderCtor,
} from "../src/utils/androidShim"
import {
	compileTaggedSql,
	createPgliteSqlClient,
	type SqlClient,
	SqlListFragment,
} from "../src/utils/dbAdapter"
import { processImage } from "../src/utils/imageProcessor"

const clients: SqlClient[] = []
const tempDirs: string[] = []
const originalContainer = process.env.HOSHINO_CONTAINER
const originalDataDir = process.env.HOSHINO_DATA_DIR

afterEach(() => {
	if (originalContainer === undefined) {
		delete process.env.HOSHINO_CONTAINER
	} else {
		process.env.HOSHINO_CONTAINER = originalContainer
	}
	if (originalDataDir === undefined) {
		delete process.env.HOSHINO_DATA_DIR
	} else {
		process.env.HOSHINO_DATA_DIR = originalDataDir
	}
})

afterAll(async () => {
	for (const client of clients) {
		await client.close().catch(() => {})
	}
	while (tempDirs.length > 0) {
		const dir = tempDirs.pop()
		if (dir) rmSync(dir, { recursive: true, force: true })
	}
})

describe("PGlite WASM PostgreSQL Adapter", () => {
	test("compileTaggedSql compiles scalars, IN-lists, and empty IN lists safely", () => {
		const strings = [
			"SELECT * FROM t WHERE agent_id = ",
			" AND user_jid IN ",
			" AND empty_col IN ",
			";",
		] as unknown as TemplateStringsArray
		Object.defineProperty(strings, "raw", { value: [...strings] })

		const compiled = compileTaggedSql(strings, [
			"hoshino",
			new SqlListFragment(["1@s.whatsapp.net", "2@s.whatsapp.net"]),
			new SqlListFragment([]),
		])

		expect(compiled.text).toBe(
			"SELECT * FROM t WHERE agent_id = $1 AND user_jid IN ($2, $3) AND empty_col IN (SELECT NULL WHERE FALSE);",
		)
		expect(compiled.params).toEqual([
			"hoshino",
			"1@s.whatsapp.net",
			"2@s.whatsapp.net",
		])
	})

	test("supports schemas, NodeFS persistence, JSONB, Dates, IN-lists, transactions & rollbacks", async () => {
		const pgDir = mkdtempSync(path.join(os.tmpdir(), "hoshino-pgdata-"))
		tempDirs.push(pgDir)

		const db = createPgliteSqlClient(pgDir)
		clients.push(db)
		expect(db.driver).toBe("pglite")

		await db`CREATE SCHEMA IF NOT EXISTS auth;`
		await db`
			CREATE TABLE auth.credentials (
				agent_id VARCHAR(255) PRIMARY KEY,
				creds JSONB NOT NULL,
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
			);
		`
		await db`
			CREATE TABLE auth.keys (
				agent_id VARCHAR(255) NOT NULL,
				key_id VARCHAR(255) NOT NULL,
				value JSONB NOT NULL,
				PRIMARY KEY (agent_id, key_id)
			);
		`

		const agentId = "hoshino-android"
		await db`
			INSERT INTO auth.credentials (agent_id, creds)
			VALUES (${agentId}, ${JSON.stringify({ me: { id: "628111@s.whatsapp.net" } })})
			ON CONFLICT (agent_id) DO UPDATE SET creds = EXCLUDED.creds;
		`

		// Forward raw TemplateStringsArray call matching Baileys PostgresAuth pattern
		const rawStrings = [
			"SELECT agent_id, creds FROM auth.credentials WHERE agent_id = ",
			";",
		] as unknown as TemplateStringsArray
		Object.defineProperty(rawStrings, "raw", { value: [...rawStrings] })
		const authRows = await db(rawStrings, agentId)
		expect(authRows.length).toBe(1)
		expect(authRows[0]?.agent_id).toBe(agentId)

		// Atomic transaction commit + IN list filtering
		await db.begin(async (tx) => {
			await tx`INSERT INTO auth.keys (agent_id, key_id, value) VALUES (${agentId}, ${"session-1"}, ${JSON.stringify({ k: 1 })})`
			await tx`INSERT INTO auth.keys (agent_id, key_id, value) VALUES (${agentId}, ${"session-2"}, ${JSON.stringify({ k: 2 })})`
		})

		const keys = await db`
			SELECT key_id FROM auth.keys
			WHERE agent_id = ${agentId} AND key_id IN ${db(["session-1", "session-2"])}
			ORDER BY key_id ASC
		`
		expect(keys.map((r) => r.key_id)).toEqual(["session-1", "session-2"])

		// Empty IN list guard should return 0 rows cleanly without SQL syntax error
		const emptyRows = await db`
			SELECT key_id FROM auth.keys
			WHERE agent_id = ${agentId} AND key_id IN ${db([])}
		`
		expect(emptyRows).toEqual([])

		// Rolled-back transaction must leave zero partial writes
		await expect(
			db.begin(async (tx) => {
				await tx`INSERT INTO auth.keys (agent_id, key_id, value) VALUES (${agentId}, ${"session-rollback"}, ${JSON.stringify({ k: 9 })})`
				throw new Error("Simulated transaction abort")
			}),
		).rejects.toThrow("Simulated transaction abort")

		const afterRollback = await db`
			SELECT key_id FROM auth.keys WHERE agent_id = ${agentId} AND key_id = ${"session-rollback"}
		`
		expect(afterRollback.length).toBe(0)

		// Verify JSONB object binding + Date binding + VACUUM FULL fallback cleanly
		await db`
			CREATE TABLE public_events_test (
				id SERIAL PRIMARY KEY,
				params JSONB NOT NULL DEFAULT '{}'::jsonb,
				occurred_at TIMESTAMPTZ NOT NULL
			);
		`
		const inserted = await db`
			INSERT INTO public_events_test (params, occurred_at)
			VALUES (${{ route: "/api/system/version", ok: true }}, ${new Date("2026-12-11T10:00:00Z")})
			RETURNING id, params;
		`
		expect(inserted.length).toBe(1)
		await db.unsafe("VACUUM FULL public_events_test;")
		await db.unsafe("REINDEX TABLE public_events_test;")

		// Re-open persisted NodeFS PGData directory and verify credential survival
		await db.close()
		const reopened = createPgliteSqlClient(pgDir)
		clients.push(reopened)
		const persistedCreds = await reopened`
			SELECT agent_id FROM auth.credentials WHERE agent_id = ${agentId}
		`
		expect(persistedCreds.length).toBe(1)
	})
})

describe("Android Shims & Portable ImageProcessor Fallback", () => {
	test("androidShim resolves persistent HOSHINO_DATA_DIR and sleep helpers", async () => {
		process.env.HOSHINO_CONTAINER = "1"
		process.env.HOSHINO_DATA_DIR = path.join(os.tmpdir(), "hoshino-data-test")

		expect(isAndroidContainerMode()).toBe(true)
		expect(resolveDataSubdir("data", "schaledb")).toBe(
			path.resolve(process.env.HOSHINO_DATA_DIR, "data", "schaledb"),
		)
		expect(getRuntimeVersionLabel().length).toBeGreaterThan(3)
		await sleepMs(5)
	})

	test("createNonIcuTextDecoderCtor strips fatal option cleanly when ICU throws ERR_NO_ICU", () => {
		class SimulatedNoIcuTextDecoder {
			readonly encoding: string
			readonly fatal: boolean
			readonly ignoreBOM: boolean

			constructor(
				label = "utf-8",
				options?: { fatal?: boolean; ignoreBOM?: boolean },
			) {
				if (options?.fatal) {
					throw new TypeError(
						'"fatal" option is not supported on Node.js compiled without ICU',
					)
				}
				if (label === "windows-1252") {
					throw new RangeError("encoding not supported without ICU")
				}
				this.encoding = label
				this.fatal = false
				this.ignoreBOM = Boolean(options?.ignoreBOM)
			}

			decode(input?: Uint8Array): string {
				return new TextDecoder("utf-8").decode(input)
			}
		}

		const Wrapped = createNonIcuTextDecoderCtor(
			SimulatedNoIcuTextDecoder as unknown as TextDecoderCtor,
		)
		const dec1 = new Wrapped("utf-8", { ignoreBOM: true, fatal: true })
		expect(dec1.decode(new Uint8Array([72, 105]))).toBe("Hi")

		const dec2 = new Wrapped("windows-1252", { fatal: true })
		expect(dec2.decode(new Uint8Array([79, 75]))).toBe("OK")
	})

	test("imageProcessor handles canvas creation, SVG via resvg-wasm, and resize/JPEG in container fallback mode", async () => {
		process.env.HOSHINO_CONTAINER = "1"

		const solidPng = await processImage({
			create: {
				width: 64,
				height: 64,
				channels: 4,
				background: { r: 255, g: 133, b: 184, alpha: 1 },
			},
		})
			.resize(32, 32, { fit: "cover" })
			.png()
			.toBuffer()

		const solidMeta = await processImage(solidPng).metadata()
		expect(solidMeta.width).toBe(32)
		expect(solidMeta.height).toBe(32)

		const svgCircle = Buffer.from(
			'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><circle cx="16" cy="16" r="16" fill="#ffffff"/></svg>',
		)
		const maskedJpeg = await processImage(solidPng)
			.composite([{ input: svgCircle, blend: "dest-in" }])
			.jpeg({ quality: 80 })
			.toBuffer()
		expect(maskedJpeg.subarray(0, 2)).toEqual(Buffer.from([0xff, 0xd8]))

		const cardPng = await processImage(
			Buffer.from(
				'<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40"><rect width="120" height="40" fill="#18202c"/></svg>',
			),
		)
			.png()
			.toBuffer()
		expect(cardPng.subarray(0, 4)).toEqual(
			Buffer.from([0x89, 0x50, 0x4e, 0x47]),
		)
	})
})
