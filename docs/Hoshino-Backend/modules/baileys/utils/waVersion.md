---
tags: [memory, backend, baileys, utils, version]
aliases: [waVersion, resolveWaWebVersion, WAVersionTuple]
updated: 2026-12-01
---

# 🌐 WhatsApp Web Version Resolver (`waVersion.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/waVersion.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/waVersion.ts)

> [!NOTE]
> Dynamically resolves a valid WhatsApp Web client version tuple (`[major, minor, patch]`) across live and persistent sources to avoid HTTP 405 Client Outdated rejections when establishing Baileys sockets.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/db|sql (`utils/db.ts`)]], [[Hoshino-Backend/utils/logger|logger]]
- **External**: `baileys` (`fetchLatestBaileysVersion`, `fetchLatestWaWebVersion`)

---

## 📦 Types & Constants
- `export type WAVersionTuple = [number, number, number]`
- `VERSION_CACHE_TTL_MS = 6 * 60 * 60 * 1000` (6 hours in-memory TTL)
- `METADATA_KEY = "wa_web_version"` in PostgreSQL table `auth.runtime_metadata`

---

## 🔧 Functions

### `invalidateWaVersionCache(): void`
Resets `cachedVersion` and `cachedVersionAt` so the next connection attempt forces live resolution (triggered on HTTP 405 errors via [[Hoshino-Backend/modules/baileys/handlers/connection.handler|connection.handler]]).

### `persistVerifiedWaVersion(version: WAVersionTuple): Promise<void>`
Skips redundant writes if `version.join(".") === lastPersistedVersionKey`; otherwise upserts `{ version, verifiedAt }` into `auth.runtime_metadata`. Logs failures as warnings.

### `fetchWaWebVersionFromHtml(): Promise<WAVersionTuple | null>` *(internal)*
Fetches `https://web.whatsapp.com/` with a Chrome User-Agent and 10s timeout (`AbortSignal.timeout(10_000)`), matching `"client_revision": <number>` to build `[2, 3000, rev]`.

### `resolveWaWebVersion(): Promise<WAVersionTuple>`
Executes a cascading resolution strategy with 6h memory cache:
1. **Primary**: `fetchLatestWaWebVersion({})` (live `https://web.whatsapp.com/sw.js`).
2. **Secondary**: `fetchWaWebVersionFromHtml()` homepage `client_revision` scrape.
3. **Tertiary**: Compares PostgreSQL last-known-good (`loadLastKnownGoodVersion()`) against `fetchLatestBaileysVersion()` via `compareVersions()`, selecting the higher tuple.
4. **Last Resort**: Awaits `fetchLatestBaileysVersion()` bundled default if no prior candidates succeeded.
