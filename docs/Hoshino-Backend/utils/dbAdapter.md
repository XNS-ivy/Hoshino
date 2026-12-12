---
tags: [memory, backend, utils, postgres, pglite, database, android]
aliases: [DbAdapter, dbAdapter.ts, PGlite Adapter]
updated: 2026-12-11
---

# 🐘 Dual Postgres / `@electric-sql/pglite` SQL Adapter (`src/utils/dbAdapter.ts`)

> **Source Code**: [dbAdapter.ts](../../../Hoshino-Backend/src/utils/dbAdapter.ts)
> **Consumer**: [[Hoshino-Backend/utils/db|db.ts]] · **Tests**: [pgliteAdapter.test.ts](../../../Hoshino-Backend/tests/pgliteAdapter.test.ts)

## Role & Architectural Scope
Provides a unified PostgreSQL tagged-template SQL client preserving 100% compatibility across native `Bun.SQL` (server/VPS) and embedded `@electric-sql/pglite` WASM + `NodeFS` (Android `:container` process / Node runtime), without statically importing `"bun"` inside Node bundles.

## Supported Features & Contracts
- **`compileTaggedSql(strings, values)`**: Converts tagged templates and `SqlListFragment` (`WHERE col IN ${sql(arr)}`) into `$1..$n` bound parameters, converting empty `IN ()` lists cleanly to `(SELECT NULL WHERE FALSE)`.
- **Callable Overloads**: Supports tagged templates ``sql`...` ``, direct forwarded invocation `sql(strings, ...values)` ([[Hoshino-Backend/modules/baileys/auth|PostgresAuth]]), `sql(array)` IN-list builder, `.unsafe()`, and ACID `.begin(async (tx) => ...)` transactions.
- **PGlite Maintenance Fallback**: Intercepts `VACUUM FULL` / `REINDEX` single-user WASM constraints in `.unsafe()`, degrading cleanly to plain `VACUUM` or no-op.
- **`createConfiguredSqlClient(url)`**: Selects `createPgliteSqlClient()` when `isAndroidContainerMode()` is true or `Bun.SQL` is absent; otherwise delegates lazily to `Bun.SQL`.
