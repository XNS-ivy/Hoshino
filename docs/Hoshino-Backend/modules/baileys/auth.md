---
tags: [memory, backend, auth, baileys, postgres]
aliases: [PostgresAuth, ImprovedAuth, usePostgresAuthState]
updated: 2026-12-09
---

# 🔐 Baileys Authentication State (`auth.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/auth.ts](../../../../Hoshino-Backend/src/modules/baileys/auth.ts)

> [!NOTE]
> Provides Baileys `AuthenticationState` persistence backends. Multi-instance production sockets run exclusively on PostgreSQL-backed `PostgresAuth` (`auth.credentials` and `auth.keys` tables), with legacy filesystem `ImprovedAuth` retained for single-instance JSON storage.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/db|sql (`utils/db.ts`)]], [[Hoshino-Backend/utils/logger|logger]]
- **External**: `node:fs`, `node:path`, `baileys` (`BufferJSON`, `initAuthCreds`, `proto`, `AuthenticationCreds`, `AuthenticationState`, `SignalDataSet`, `SignalDataTypeMap`), `node-cache`

---

## 📦 Classes & Functions

### `ImprovedAuth` *(Filesystem Legacy Backend)*
- **Constructor**: `constructor(baseDir: \`./\${string}\` | string = "./auth")` — Creates `baseDir/keys`, initializes `NodeCache` (`stdTTL: 1800`, `checkperiod: 600`, `useClones: false`, `deleteOnExpire: true`), and loads `creds.json` or `initAuthCreds()`.
- **Properties & Accessors**:
  - `get keysDir(): string`
  - `get state(): AuthenticationState`
  - `saveCreds: () => Promise<void>` — Atomic write (`${safeFile}.tmp` -> `fs.renameSync`).
  - `keys: AuthenticationState["keys"]` — Sanitized `<type>-<id>.json` reads/writes cached in `NodeCache` and debounced via `setTimeout(..., 0)`.

### `PostgresAuth` & Helper Functions
Multi-instance PostgreSQL Signal & Credentials manager scoped by `agentId` with durable writes and delete-tombstone protection.
- **Pure Helpers**:
  - `toSafeSignalKey(type, id)` — Normalizes `<type>-<id>` replacing `[:<>"/\\|?*] -> _`.
  - `toSafeSignalPrefix(type)` — Computes normalized `${type}-` prefix for prefix enumeration (`listIds`).
  - `deserializeCredsPayload(raw)` — Restores `AuthenticationCreds` from JSON string or auto-parsed JSONB via `BufferJSON.reviver`.
  - `reviveSignalKeyValue(type, rawVal)` — Revives `auth.keys` JSONB rows safely: keeps scalar `lid-mapping` values as `string` (handling unquoted scalar strings/numbers from `Bun.SQL`), hydrates `app-state-sync-key` objects with `proto.Message.AppStateSyncKeyData.fromObject()`, and restores `BufferJSON` byte buffers.
  - `flushAllActivePostgresAuth()` — Flushes every active `PostgresAuth` write/cred queue across the process before exit.
- **Internal Caches & Queues**:
  - `this.cache = new NodeCache({ stdTTL: 1800, checkperiod: 600, useClones: false, deleteOnExpire: true })` (30-minute Signal key cache).
  - `private tombstoneKeys: Set<string>` — Tracks keys deleted via `keys.set(..., null)` so concurrent or pre-commit `keys.get()` calls cannot resurrect stale DB sessions.
  - `private keyWriteQueue: Promise<void>` & `private credsSaveQueue: Promise<void>` — Serialize PostgreSQL key batches and credential saves in causal order.
  - `private db: AuthSqlClient` — Injectable tagged-template + transactional query executor (`sql` + `sql.begin` by default) for deterministic unit testing.
- **Methods**:
  - `static async init(agentId: string, db?: AuthSqlClient): Promise<PostgresAuth>` — Queries `auth.credentials` for `agent_id`, deserializes creds or initializes via `initAuthCreds()` (immediately calling `saveCreds()` on first boot), and registers the instance in `PostgresAuth.activeInstances`.
  - `saveCreds = async (): Promise<void>` — Serializes `this.creds` through `credsSaveQueue` and upserts `auth.credentials` (`::jsonb`), guaranteeing newer state is never overwritten by slower earlier saves.
  - `keys.get(type, ids)` — Returns L1 `NodeCache` hits first (skipping active `tombstoneKeys`), awaits `this.keyWriteQueue` on cache miss so concurrent writes settle before DB read, batch-queries remaining keys via `WHERE agent_id = $1 AND key_id = ANY($2::text[])`, skips any corrupt JSON rows individually instead of aborting the batch, and hydrates values via `reviveSignalKeyValue()` (supporting Baileys `7.2.0` `message-secret` buffers).
  - `keys.set(data)` — Synchronously updates `NodeCache` and `tombstoneKeys`, then chains and **awaits** transactional persistence (`persistKeyBatch(deleteList, upserts)` using `db.begin`) before resolving, ensuring durable Signal ratchets/keys across restarts.
  - `keys.listIds(type): AsyncIterable<string>` — Awaits `this.keyWriteQueue`, queries `auth.keys` scoped by `agent_id` and escaped `LIKE ... ESCAPE '!'` prefix (`toSafeSignalPrefix`), and merges un-tombstoned cached entries without duplicates so `MessageSecretStore` can purge cleared/deleted chat secrets cleanly.
  - `keys.clear()` — Serializes behind `keyWriteQueue`, flushes `NodeCache`/`tombstoneKeys`, and deletes only `auth.keys` rows for `this.agentId` without touching `auth.credentials`.
  - `async flush(): Promise<void>` / `async close(): Promise<void>` — Drains queued key & cred writes; `close()` also clears caches and deregisters from `activeInstances`.
  - `async clearSession(): Promise<void>` — Awaits queued writes, deletes `auth.credentials` and `auth.keys` rows for `this.agentId`, clears caches/tombstones, and deregisters the instance.
  - `get state(): AuthenticationState` — Returns `{ creds: this.creds, keys: this.keys }`.

### `usePostgresAuthState(agentId: string, db?: AuthSqlClient)`
- **Returns**: `Promise<{ state: AuthenticationState; saveCreds: () => Promise<void>; clearSession: () => Promise<void>; flush: () => Promise<void>; close: () => Promise<void>; authInstance: PostgresAuth }>`
- **Usage**: Called by [[Hoshino-Backend/modules/baileys/socket|SocketManager]] inside `startSockInternal()`, `stopSock()`, `shutdownAll()`, and `deleteAgent()`.

---

## 🗄️ Database Tables
- `auth.credentials` (`agent_id`, `creds`, `updated_at`)
- `auth.keys` (`agent_id`, `key_id`, `value`, `updated_at`)
*(Initialized by `initAuthDatabase()` in [[Hoshino-Backend/utils/db|db.ts]])*
