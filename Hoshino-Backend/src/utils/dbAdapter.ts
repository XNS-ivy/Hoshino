import fs from "node:fs"
import { PGlite } from "@electric-sql/pglite"
import { NodeFS } from "@electric-sql/pglite/nodefs"
import { isAndroidContainerMode, resolveDataSubdir } from "@utils/androidShim"

export type SqlRow = Record<string, unknown>
export type SqlQueryResult = SqlRow[] & { count?: number }

export class SqlListFragment {
	public readonly values: readonly unknown[]

	constructor(values: readonly unknown[]) {
		this.values = values
	}
}

export interface SqlExecutor {
	(strings: TemplateStringsArray, ...values: unknown[]): Promise<SqlQueryResult>
	(valueList: readonly unknown[]): SqlListFragment
	unsafe(queryText: string, params?: unknown[]): Promise<SqlQueryResult>
}

export interface SqlClient extends SqlExecutor {
	begin<T>(fn: (tx: SqlExecutor) => Promise<T>): Promise<T>
	close(): Promise<void>
	readonly driver: "bun-sql" | "pglite"
}

interface PgliteQueryTarget {
	query: <T = SqlRow>(
		queryText: string,
		params?: unknown[],
	) => Promise<{ rows: T[]; affectedRows?: number }>
	exec: (
		queryText: string,
	) => Promise<Array<{ rows: SqlRow[]; affectedRows?: number }>>
}

function isTemplateStringsArray(arg: unknown): arg is TemplateStringsArray {
	return Array.isArray(arg) && "raw" in arg
}

function normalizeSqlParam(value: unknown): unknown {
	if (value === undefined) return null
	if (value === null) return null
	if (
		typeof value === "string" ||
		typeof value === "number" ||
		typeof value === "boolean" ||
		typeof value === "bigint" ||
		value instanceof Date ||
		Buffer.isBuffer(value) ||
		value instanceof Uint8Array
	) {
		return value
	}
	return value
}

/**
 * Compiles a tagged SQL template (including `IN ${sql(array)}` list fragments) into `$1..$n` Postgres SQL + bound params.
 */
export function compileTaggedSql(
	strings: TemplateStringsArray,
	values: readonly unknown[],
): { text: string; params: unknown[] } {
	let text = ""
	const params: unknown[] = []

	for (let i = 0; i < strings.length; i++) {
		text += strings[i] ?? ""
		if (i >= values.length) continue
		const val = values[i]
		if (val instanceof SqlListFragment) {
			if (val.values.length === 0) {
				text += "(SELECT NULL WHERE FALSE)"
			} else {
				const placeholders: string[] = []
				for (const item of val.values) {
					params.push(normalizeSqlParam(item))
					placeholders.push(`$${params.length}`)
				}
				text += `(${placeholders.join(", ")})`
			}
		} else {
			params.push(normalizeSqlParam(val))
			text += `$${params.length}`
		}
	}

	return { text, params }
}

function toResultArray(rows: SqlRow[], affectedRows?: number): SqlQueryResult {
	return Object.assign([...rows], {
		count: affectedRows ?? rows.length,
	})
}

function createPgliteExecutor(
	getTarget: () => Promise<PgliteQueryTarget>,
): SqlExecutor {
	const execImpl = (
		firstArg: TemplateStringsArray | readonly unknown[],
		...restArgs: unknown[]
	): Promise<SqlQueryResult> | SqlListFragment => {
		if (!isTemplateStringsArray(firstArg)) {
			return new SqlListFragment(firstArg)
		}

		const { text, params } = compileTaggedSql(firstArg, restArgs)
		return (async () => {
			const target = await getTarget()
			const res = await target.query<SqlRow>(text, params)
			return toResultArray(res.rows, res.affectedRows)
		})()
	}

	const unsafe = async (
		queryText: string,
		params?: unknown[],
	): Promise<SqlQueryResult> => {
		const target = await getTarget()
		if (params && params.length > 0) {
			const normalized = params.map(normalizeSqlParam)
			const res = await target.query<SqlRow>(queryText, normalized)
			return toResultArray(res.rows, res.affectedRows)
		}

		const trimmedUpper = queryText.trim().toUpperCase()
		try {
			const results = await target.exec(queryText)
			const last = results[results.length - 1]
			return toResultArray(last?.rows ?? [], last?.affectedRows ?? 0)
		} catch (error) {
			// PGlite runs Postgres in WASM single-user mode where VACUUM FULL / REINDEX may fall back to plain VACUUM or no-op safely
			if (trimmedUpper.startsWith("VACUUM")) {
				const fallbackMatch = queryText.match(/VACUUM\s+(?:FULL\s+)?([^;\s]+)/i)
				if (fallbackMatch?.[1]) {
					await target.exec(`VACUUM ${fallbackMatch[1]};`).catch(() => {})
				}
				return toResultArray([], 0)
			}
			if (trimmedUpper.startsWith("REINDEX")) {
				return toResultArray([], 0)
			}
			throw error
		}
	}

	return Object.assign(execImpl, { unsafe }) as unknown as SqlExecutor
}

/**
 * Builds a PGlite WASM-backed `SqlClient` compatible with `Bun.SQL` tagged templates, `sql(list)`, `.unsafe()`, and `.begin()`.
 */
export function createPgliteSqlClient(pgDataTarget?: string): SqlClient {
	const resolvedTarget =
		pgDataTarget ??
		process.env.HOSHINO_PGDATA?.trim() ??
		resolveDataSubdir("pgdata")

	let dbInstance: PGlite | null = null
	let readyPromise: Promise<PGlite> | null = null
	let closed = false

	const ensureReady = (): Promise<PGlite> => {
		if (closed) {
			throw new Error("PGlite database connection has already been closed")
		}
		if (dbInstance) return Promise.resolve(dbInstance)
		if (!readyPromise) {
			readyPromise = (async () => {
				let instance: PGlite
				if (resolvedTarget === ":memory:") {
					instance = new PGlite()
				} else {
					fs.mkdirSync(resolvedTarget, { recursive: true })
					instance = new PGlite({
						fs: new NodeFS(resolvedTarget),
					})
				}
				await instance.waitReady
				dbInstance = instance
				return instance
			})()
		}
		return readyPromise
	}

	const rootExec = createPgliteExecutor(ensureReady)

	const begin = async <T>(fn: (tx: SqlExecutor) => Promise<T>): Promise<T> => {
		const db = await ensureReady()
		return await db.transaction(async (pgTx) => {
			const txExec = createPgliteExecutor(() =>
				Promise.resolve(pgTx as unknown as PgliteQueryTarget),
			)
			return await fn(txExec)
		})
	}

	const close = async (): Promise<void> => {
		if (closed) return
		closed = true
		const pending = readyPromise
		readyPromise = null
		if (dbInstance) {
			await dbInstance.close()
			dbInstance = null
		} else if (pending) {
			const instance = await pending.catch(() => null)
			if (instance) await instance.close()
		}
	}

	return Object.assign(rootExec, {
		begin,
		close,
		driver: "pglite" as const,
	}) as unknown as SqlClient
}

interface BunSqlCallable {
	(strings: TemplateStringsArray, ...values: unknown[]): Promise<SqlQueryResult>
	(valueList: readonly unknown[]): unknown
	unsafe(queryText: string, params?: unknown[]): Promise<SqlQueryResult>
	begin<T>(fn: (tx: unknown) => Promise<T>): Promise<T>
	close?(): Promise<void>
}

interface BunGlobalShape {
	SQL?: new (options: { url: string }) => BunSqlCallable
}

/**
 * Builds a lazy-resolved `Bun.SQL` adapter without statically importing `"bun"` so Node.js Android bundles start cleanly.
 */
export function createBunSqlClient(connectionUrl: string): SqlClient {
	const bunGlobal = (globalThis as { Bun?: BunGlobalShape }).Bun
	if (!bunGlobal?.SQL) {
		throw new Error(
			"Bun.SQL runtime is unavailable; enable HOSHINO_DB_MODE=pglite on Node.js hosts.",
		)
	}
	const nativeSql = new bunGlobal.SQL({ url: connectionUrl })

	const callable = (
		firstArg: TemplateStringsArray | readonly unknown[],
		...restArgs: unknown[]
	) => {
		if (isTemplateStringsArray(firstArg)) {
			return nativeSql(firstArg, ...restArgs)
		}
		return nativeSql(firstArg)
	}

	const unsafe = (queryText: string, params?: unknown[]) =>
		nativeSql.unsafe(queryText, params)

	const begin = <T>(fn: (tx: SqlExecutor) => Promise<T>): Promise<T> =>
		nativeSql.begin((nativeTx) => fn(nativeTx as SqlExecutor))

	const close = async (): Promise<void> => {
		if (typeof nativeSql.close === "function") {
			await nativeSql.close()
		}
	}

	return Object.assign(callable, {
		unsafe,
		begin,
		close,
		driver: "bun-sql" as const,
	}) as unknown as SqlClient
}

/**
 * Selects PGlite WASM (`HOSHINO_CONTAINER=1` / `HOSHINO_DB_MODE=pglite` / Node.js) or native `Bun.SQL`.
 */
export function createConfiguredSqlClient(connectionUrl: string): SqlClient {
	const forcePglite =
		isAndroidContainerMode() ||
		typeof (globalThis as { Bun?: BunGlobalShape }).Bun?.SQL !== "function"
	if (forcePglite) {
		return createPgliteSqlClient()
	}
	return createBunSqlClient(connectionUrl)
}
