---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/auth.ts`

**Source**: [auth.ts](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 604
- **Symbols**: 22

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ImprovedAuth` | `class` | [L14-L174](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L14-L174) | `export class ImprovedAuth {` |
| `ImprovedAuth.constructor` | `method` | [L22-L35](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L22-L35) | `constructor(baseDir: './${string}' \| string = "./auth") {` |
| `ImprovedAuth.sanitizeFileName` | `method` | [L41-L43](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L41-L43) | `private sanitizeFileName(name: string) {` |
| `ImprovedAuth.loadAuth` | `method` | [L45-L58](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L45-L58) | `private loadAuth(file: string) {` |
| `ImprovedAuth.saveJSON` | `method` | [L60-L67](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L60-L67) | `private saveJSON(file: string, data: unknown) {` |
| `ImprovedAuth.saveAuth` | `method` | [L69-L81](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L69-L81) | `private saveAuth(file: string, data: unknown) {` |
| `ImprovedAuth.deleteFile` | `method` | [L83-L89](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L83-L89) | `private deleteFile(file: string) {` |
| `ImprovedAuth.isNullLike` | `method` | [L91-L93](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L91-L93) | `private isNullLike(v: unknown) {` |
| `AuthSqlRow` | `type` | [L179-L189](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L179-L189) | PostgreSQL-backed Auth state implementation for Baileys multi-instance support. |
| `AuthSqlQueryExecutor` | `type` | [L181-L189](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L181-L189) | `export type AuthSqlQueryExecutor = (` |
| `AuthSqlClient` | `interface` | [L186-L189](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L186-L189) | `export interface AuthSqlClient {` |
| `toSafeSignalKey` | `function` | [L206-L208](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L206-L208) | Normalizes a Baileys signal store '(type, id)' tuple into the safe 'key_id' format stored in 'auth.keys'. |
| `toPgTextArrayLiteral` | `function` | [L213-L214](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L213-L214) | Formats a string list into a PostgreSQL 'text[]' literal for '= ANY(...)'. |
| `deserializeCredsPayload` | `function` | [L221-L224](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L221-L224) | Deserializes persisted Baileys 'AuthenticationCreds' from JSONB text or auto-parsed JS objects while restoring Buffer instances via 'BufferJSON'. |
| `reviveSignalKeyValue` | `function` | [L231-L264](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L231-L264) | Revives a persisted 'auth.keys' JSONB value back into the expected Baileys Signal key structure, ensuring protobuf 'AppStateSyncKeyData' instances and scalar 'lid-mapping' strings remain intact across restarts. |
| `PostgresAuth` | `class` | [L271-L578](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L271-L578) | Durable PostgreSQL-backed Baileys 'AuthenticationState' store with in-memory 'NodeCache' read-through, serialized key/credential writes, and delete-tombstone guards that prevent stale session resurrection across rapid writes and restarts. |
| `PostgresAuth.flushAllActive` | `method` | [L299-L303](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L299-L303) | `static async flushAllActive(): Promise<void> {` |
| `PostgresAuth.flush` | `method` | [L539-L541](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L539-L541) | `async flush(): Promise<void> {` |
| `PostgresAuth.close` | `method` | [L543-L548](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L543-L548) | `async close(): Promise<void> {` |
| `PostgresAuth.clearSession` | `method` | [L550-L570](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L550-L570) | `async clearSession(): Promise<void> {` |
| `flushAllActivePostgresAuth` | `function` | [L583-L585](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L583-L585) | Helper function to flush all active PostgresAuth stores prior to shutdown. |
| `usePostgresAuthState` | `function` | [L590-L603](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L590-L603) | Helper function to create PostgreSQL Auth state for a Baileys session. |
