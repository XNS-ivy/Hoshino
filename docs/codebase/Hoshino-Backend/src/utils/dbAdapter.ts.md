---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/utils/dbAdapter.ts`

**Source**: [dbAdapter.ts](../../../../../Hoshino-Backend/src/utils/dbAdapter.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 290
- **Symbols**: 17

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `SqlRow` | `type` | [L6-L7](../../../../../Hoshino-Backend/src/utils/dbAdapter.ts#L6-L7) | `export type SqlRow = Record<string, unknown>` |
| `SqlQueryResult` | `type` | [L7-L7](../../../../../Hoshino-Backend/src/utils/dbAdapter.ts#L7-L7) | `export type SqlQueryResult = SqlRow[] & { count?: number }` |
| `SqlListFragment` | `class` | [L9-L15](../../../../../Hoshino-Backend/src/utils/dbAdapter.ts#L9-L15) | `export class SqlListFragment {` |
| `SqlListFragment.constructor` | `method` | [L12-L14](../../../../../Hoshino-Backend/src/utils/dbAdapter.ts#L12-L14) | `constructor(values: readonly unknown[]) {` |
| `SqlExecutor` | `interface` | [L17-L21](../../../../../Hoshino-Backend/src/utils/dbAdapter.ts#L17-L21) | `export interface SqlExecutor {` |
| `SqlClient` | `interface` | [L23-L27](../../../../../Hoshino-Backend/src/utils/dbAdapter.ts#L23-L27) | `export interface SqlClient extends SqlExecutor {` |
| `PgliteQueryTarget` | `interface` | [L29-L37](../../../../../Hoshino-Backend/src/utils/dbAdapter.ts#L29-L37) | `interface PgliteQueryTarget {` |
| `isTemplateStringsArray` | `function` | [L39-L41](../../../../../Hoshino-Backend/src/utils/dbAdapter.ts#L39-L41) | `function isTemplateStringsArray(arg: unknown): arg is TemplateStringsArray {` |
| `normalizeSqlParam` | `function` | [L43-L58](../../../../../Hoshino-Backend/src/utils/dbAdapter.ts#L43-L58) | `function normalizeSqlParam(value: unknown): unknown {` |
| `compileTaggedSql` | `function` | [L63-L66](../../../../../Hoshino-Backend/src/utils/dbAdapter.ts#L63-L66) | Compiles a tagged SQL template (including 'IN ${sql(array)}' list fragments) into '$1..$n' Postgres SQL + bound params. |
| `toResultArray` | `function` | [L94-L98](../../../../../Hoshino-Backend/src/utils/dbAdapter.ts#L94-L98) | `function toResultArray(rows: SqlRow[], affectedRows?: number): SqlQueryResult {` |
| `createPgliteExecutor` | `function` | [L100-L152](../../../../../Hoshino-Backend/src/utils/dbAdapter.ts#L100-L152) | `function createPgliteExecutor(` |
| `createPgliteSqlClient` | `function` | [L157-L222](../../../../../Hoshino-Backend/src/utils/dbAdapter.ts#L157-L222) | Builds a PGlite WASM-backed 'SqlClient' compatible with 'Bun.SQL' tagged templates, 'sql(list)', '.unsafe()', and '.begin()'. |
| `BunSqlCallable` | `interface` | [L224-L230](../../../../../Hoshino-Backend/src/utils/dbAdapter.ts#L224-L230) | `interface BunSqlCallable {` |
| `BunGlobalShape` | `interface` | [L232-L234](../../../../../Hoshino-Backend/src/utils/dbAdapter.ts#L232-L234) | `interface BunGlobalShape {` |
| `createBunSqlClient` | `function` | [L239-L276](../../../../../Hoshino-Backend/src/utils/dbAdapter.ts#L239-L276) | Builds a lazy-resolved 'Bun.SQL' adapter without statically importing '"bun"' so Node.js Android bundles start cleanly. |
| `createConfiguredSqlClient` | `function` | [L281-L289](../../../../../Hoshino-Backend/src/utils/dbAdapter.ts#L281-L289) | Selects PGlite WASM ('HOSHINO_CONTAINER=1' / 'HOSHINO_DB_MODE=pglite' / Node.js) or native 'Bun.SQL'. |
