---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/modules/baileys/auth.ts`

**Source**: [auth.ts](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 725
- **Symbols**: 24

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ImprovedAuth` | `class` | [L14-L208](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L14-L208) | `export class ImprovedAuth {` |
| `ImprovedAuth.constructor` | `method` | [L22-L35](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L22-L35) | `constructor(baseDir: './${string}' \| string = "./auth") {` |
| `ImprovedAuth.sanitizeFileName` | `method` | [L41-L43](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L41-L43) | `private sanitizeFileName(name: string) {` |
| `ImprovedAuth.loadAuth` | `method` | [L45-L58](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L45-L58) | `private loadAuth(file: string) {` |
| `ImprovedAuth.saveJSON` | `method` | [L60-L67](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L60-L67) | `private saveJSON(file: string, data: unknown) {` |
| `ImprovedAuth.saveAuth` | `method` | [L69-L81](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L69-L81) | `private saveAuth(file: string, data: unknown) {` |
| `ImprovedAuth.deleteFile` | `method` | [L83-L89](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L83-L89) | `private deleteFile(file: string) {` |
| `ImprovedAuth.isNullLike` | `method` | [L91-L93](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L91-L93) | `private isNullLike(v: unknown) {` |
| `AuthSqlRow` | `type` | [L213-L223](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L213-L223) | PostgreSQL-backed Auth state implementation for Baileys multi-instance support. |
| `AuthSqlQueryExecutor` | `type` | [L215-L223](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L215-L223) | `export type AuthSqlQueryExecutor = (` |
| `AuthSqlClient` | `interface` | [L220-L223](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L220-L223) | `export interface AuthSqlClient {` |
| `toSafeSignalKey` | `function` | [L240-L242](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L240-L242) | Normalizes a Baileys signal store '(type, id)' tuple into the safe 'key_id' format stored in 'auth.keys'. |
| `toSafeSignalPrefix` | `function` | [L247-L249](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L247-L249) | Computes the 'auth.keys.key_id' prefix for all entries of a given 'SignalDataType'. |
| `escapeSqlLikePattern` | `function` | [L254-L256](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L254-L256) | Escapes SQL LIKE wildcards ('%', '_') and the custom '!' escape token. |
| `toPgTextArrayLiteral` | `function` | [L261-L262](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L261-L262) | Formats a string list into a PostgreSQL 'text[]' literal for '= ANY(...)'. |
| `deserializeCredsPayload` | `function` | [L269-L272](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L269-L272) | Deserializes persisted Baileys 'AuthenticationCreds' from JSONB text or auto-parsed JS objects while restoring Buffer instances via 'BufferJSON'. |
| `reviveSignalKeyValue` | `function` | [L279-L312](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L279-L312) | Revives a persisted 'auth.keys' JSONB value back into the expected Baileys Signal key structure, ensuring protobuf 'AppStateSyncKeyData' instances and scalar 'lid-mapping' strings remain intact across restarts. |
| `PostgresAuth` | `class` | [L319-L699](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L319-L699) | Durable PostgreSQL-backed Baileys 'AuthenticationState' store with in-memory 'NodeCache' read-through, serialized key/credential writes, and delete-tombstone guards that prevent stale session resurrection across rapid writes and restarts. |
| `PostgresAuth.flushAllActive` | `method` | [L347-L351](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L347-L351) | `static async flushAllActive(): Promise<void> {` |
| `PostgresAuth.flush` | `method` | [L660-L662](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L660-L662) | `async flush(): Promise<void> {` |
| `PostgresAuth.close` | `method` | [L664-L669](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L664-L669) | `async close(): Promise<void> {` |
| `PostgresAuth.clearSession` | `method` | [L671-L691](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L671-L691) | `async clearSession(): Promise<void> {` |
| `flushAllActivePostgresAuth` | `function` | [L704-L706](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L704-L706) | Helper function to flush all active PostgresAuth stores prior to shutdown. |
| `usePostgresAuthState` | `function` | [L711-L724](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L711-L724) | Helper function to create PostgreSQL Auth state for a Baileys session. |
