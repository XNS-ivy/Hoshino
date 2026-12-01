---
tags: [memory, backend, auth, baileys, postgres]
aliases: [PostgresAuth, ImprovedAuth, usePostgresAuthState]
updated: 2026-12-01
---

# 🔐 Baileys Authentication State (`auth.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/auth.ts](../../../../Hoshino-Backend/src/modules/baileys/auth.ts)

> [!NOTE]
> Provides Baileys `AuthenticationState` persistence backends. Multi-instance production sockets run exclusively on PostgreSQL-backed `PostgresAuth` (`auth.credentials` and `auth.keys` tables), with legacy filesystem `ImprovedAuth` retained for single-instance JSON storage.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/db|sql (`utils/db.ts`)]], [[Hoshino-Backend/utils/logger|logger]]
- **External**: `node:fs`, `node:path`, `baileys` (`BufferJSON`, `initAuthCreds`, `AuthenticationCreds`, `AuthenticationState`, `SignalDataSet`, `SignalDataTypeMap`), `node-cache`

---

## 📦 Classes & Functions

### `ImprovedAuth` *(Filesystem Legacy Backend)*
- **Constructor**: `constructor(baseDir: \`./\${string}\` | string = "./auth")` — Creates `baseDir/keys`, initializes `NodeCache` (`stdTTL: 1800`, `checkperiod: 600`, `useClones: false`, `deleteOnExpire: true`), and loads `creds.json` or `initAuthCreds()`.
- **Properties & Accessors**:
  - `get keysDir(): string`
  - `get state(): AuthenticationState`
  - `saveCreds: () => Promise<void>` — Atomic write (`${safeFile}.tmp` -> `fs.renameSync`).
  - `keys: AuthenticationState["keys"]` — Sanitized `<type>-<id>.json` reads/writes cached in `NodeCache` and debounced via `setTimeout(..., 0)`.

### `PostgresAuth`
Multi-instance PostgreSQL Signal & Credentials manager scoped by `agentId`.
- **Internal Caches & Queues**:
  - `this.cache = new NodeCache({ stdTTL: 1800, checkperiod: 600, useClones: false, deleteOnExpire: true })` (30-minute Signal key cache).
  - `private pendingWrites: Map<string, unknown | null>` — Coalesces bursts of key mutations and flushes after a 50ms debounce (`scheduleFlushKeys()` -> `flushKeysToDb()`).
- **Methods**:
  - `static async init(agentId: string): Promise<PostgresAuth>` — Queries `auth.credentials` for `agent_id`; parses `creds` with `BufferJSON.reviver` or initializes via `initAuthCreds()` and immediately calls `saveCreds()` on first boot. Logs & rethrows DB errors.
  - `saveCreds = async (): Promise<void>` — Serializes `this.creds` with `BufferJSON.replacer` and upserts `auth.credentials` (`::jsonb`).
  - `keys.get(type, ids)` — Sanitizes each key (`[:<>"/\\|?*] -> _`), returns L1 `NodeCache` hits first, and batch-queries missing keys via `WHERE agent_id = $1 AND key_id = ANY($2::text[])` in `auth.keys`, reviving and warming the cache.
  - `keys.set(data)` — Updates/deletes entries in `NodeCache` immediately, queues `value` (or `null` tombstone) into `pendingWrites`, and schedules `flushKeysToDb()`.
  - `private async flushKeysToDb(): Promise<void>` — Drains `pendingWrites` and executes `DELETE FROM auth.keys` (`value === null`) or `INSERT ... ON CONFLICT DO UPDATE` per key, isolating per-key DB failures via `logger.error`.
  - `async clearSession(): Promise<void>` — Deletes all `auth.credentials` and `auth.keys` rows for `this.agentId` and calls `this.cache.flushAll()`.
  - `get state(): AuthenticationState` — Returns `{ creds: this.creds, keys: this.keys }`.

### `usePostgresAuthState(agentId: string)`
- **Returns**: `Promise<{ state: AuthenticationState; saveCreds: () => Promise<void>; clearSession: () => Promise<void>; authInstance: PostgresAuth }>`
- **Usage**: Called by [[Hoshino-Backend/modules/baileys/socket|SocketManager]] inside `startSock()` and `deleteAgent()`.

---

## 🗄️ Database Tables
- `auth.credentials` (`agent_id`, `creds`, `updated_at`)
- `auth.keys` (`agent_id`, `key_id`, `value`, `updated_at`)
*(Initialized by `initAuthDatabase()` in [[Hoshino-Backend/utils/db|db.ts]])*
