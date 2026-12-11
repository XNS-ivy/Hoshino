---
tags: [memory, backend, socket, baileys]
aliases: [SocketManager, socketManager, groupCache, messageStore]
updated: 2026-12-11
---

# 🌐 Baileys Socket Manager (`socket.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/socket.ts](../../../../Hoshino-Backend/src/modules/baileys/socket.ts)

> [!NOTE]
> Central singleton orchestrating multiple simultaneous `WASocket` agent sessions, PostgreSQL auth binding, automatic WhatsApp Web version negotiation, outgoing media messaging, incoming media decryption, and startup session recovery.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/repositories/agent.repository|agentRepository]], [[Hoshino-Backend/repositories/interactive.repository|interactiveRepository]], [[Hoshino-Backend/repositories/message.repository|messageRepository]], [[Hoshino-Backend/services/commandLoader|commandLoader]], [[Hoshino-Backend/services/wsManager|wsManager]], [[Hoshino-Backend/utils/logger|logger]], [[Hoshino-Backend/modules/baileys/auth|auth]], [[Hoshino-Backend/modules/baileys/handlers/connection.handler|connection.handler]], [[Hoshino-Backend/modules/baileys/handlers/group.handler|group.handler]], [[Hoshino-Backend/modules/baileys/handlers/message.handler|message.handler]], [[Hoshino-Backend/modules/baileys/types|types]], [[Hoshino-Backend/modules/baileys/utils/baileysLogger|baileysLogger]], [[Hoshino-Backend/modules/baileys/utils/groupHelper|groupHelper]], [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|interactiveMessages]], [[Hoshino-Backend/modules/baileys/utils/messageParser|messageParser]], [[Hoshino-Backend/modules/baileys/utils/socketAutomations|socketAutomations]], [[Hoshino-Backend/modules/baileys/utils/soundSticker|soundSticker]], [[Hoshino-Backend/modules/baileys/utils/waVersion|waVersion]]
- **External**: `node:dns/promises`, `@cacheable/node-cache`, `baileys` (`makeWASocket`, `Browsers`, `CacheStore`, `downloadMediaMessage`, `isJidBroadcast`, `isJidStatusBroadcast`, `makeCacheableSignalKeyStore`)

---

## 📦 Exports

- `export const groupCache`: `NodeCache` (`stdTTL: 5 * 60`, `useClones: false`) shared with handlers for `cachedGroupMetadata`.
- `export const messageStore`: `Map<string, WAMessage>` storing raw message payloads under both `${jid}:${msgId}` and `fromMe`-scoped `${jid}:${msgId}:${me|them}` keys via `storeCachedMessage()`.
- `export function isExpectedUnavailableMediaError(err: unknown): boolean`: Classifies expected unavailable media failures (`404`/`410`, `"No sock"`, `"not a media message"`, `"No message present"`, `"Media re-upload failed"`, `"No valid media URL or directPath"`) so callers log `logger.warn` instead of generating false Crashlytics errors.
- `export function findStoredMessage(msgId: string, jid?: string): WAMessage | undefined`: Resolves cached `WAMessage` entries by `getCachedMessage()`, direct ID, or `:${msgId}` / `:me` / `:them` suffix fallback.
- `export class SocketManager` (singleton exported as `export const socketManager = SocketManager.getInstance()`)

---

## 🔧 Class Methods (`SocketManager`)

### `static getInstance(): SocketManager`
Returns the singleton `SocketManager` instance.

### `async initDatabase(): Promise<void>`
Installs Baileys field-134 sound sticker protobuf hooks via `installSoundStickerCodec()`, initializes database schemas via `agentRepository.initDatabase()`, and loads command modules via `commandLoader.init()`.

### `sanitizeAgentId(agentId: string): string`
Replaces characters outside `[a-zA-Z0-9_-]` with `_` so DB keys and route IDs remain safe.

### `async startSock(agentName: string, agentPhoneNumber?: string): Promise<{ sock: WASocket; session: AgentSession }>`
- **Purpose**: Boots or reuses an active `WASocket` instance with per-agent single-flight deduplication (`startingPromises`).
- **Internal Logic**:
  1. Computes `safeAgentId`, clears `isStopping`, joins any in-flight `startingPromises.get(safeAgentId)`, or returns an already-active session from `this.sessions`.
  2. Inside `startSockInternal()`, ensures `initDatabase()`, flushes/closes any lingering prior auth handle (`closeAuthState(safeAgentId)`), loads `usePostgresAuthState(safeAgentId)` (storing `{ flush, close }` in `this.authStates`), builds an agent-attributed `createBaileysLogger(safeAgentId)`, and resolves WA Web version via `resolveWaWebVersion()`.
  3. Initializes `AgentSession` with `status: "connecting"`, updates DB via `agentRepository.upsertAgentStatus()`, and broadcasts `"status_change"` WebSocket event.
  4. Spawns `makeWASocket` with `Browsers.ubuntu("Chrome")`, agent-scoped `agentBaileysLogger` (warning/error visibility), `makeCacheableSignalKeyStore`, custom IPv4-friendly `dns.lookup` resolver (`resolveDNSHost`), `msgRetryCounterCache` (`maxMsgRetryCount: 5`), bounded `recentMessageCache: { maxMessages: 512, ttlMs: 300_000 }`, `connectTimeoutMs: 20_000`, `defaultQueryTimeoutMs: 60_000`, `keepAliveIntervalMs: 30_000`, `shouldIgnoreJid: (jid) => isJidBroadcast(jid) && !isJidStatusBroadcast(jid)`, `getMessage` backed by `resolveStoredProtoMessage()` (passing `expectedFromMe`, `requireFromMe: key.fromMe === true`, and `ownJids` for Baileys `7.2.0` retry & pre-upgrade fallback safety), and `cachedGroupMetadata` from `groupCache`. Baileys `7.2.0` natively handles `<offline_batch>` catch-up pagination (`CB:ib,,offline_preview` .. `CB:ib,,offline`).
  5. If `!creds.registered && agentPhoneNumber`, schedules `requestPairingCode(...)` after `2000ms`.
  6. Subscribes `sock.ev.process`, isolating each event section via `runEventSection(safeAgentId, section, fn)` so failures inside one handler never halt subsequent events (such as `messages.upsert`):
     - `"creds.update"` -> `await saveCreds()`
     - `"connection.update"` -> `handleConnectionUpdate(...)` (passing `onReconnect`, `onVersionMismatch: invalidateWaVersionCache`, `onVersionVerified: persistVerifiedWaVersion`)
     - `"messages.upsert"` -> `handleMessagesUpsert(...)`
     - `"messages.update"` -> `handleMessagesUpdateEvents(...)` (persists poll votes, event RSVPs, revokes, and edits)
     - `"messages.reaction"` -> attaches/removes reaction emoji inside target message JSON via `messageRepository.recordReactionOnMessage()` and broadcasts `"message_update"`
     - `"messages.delete"` -> marks revoked/deleted message keys via `messageRepository.patchMessageContent()` and broadcasts `"message_update"`
     - `"chats.update"` -> syncs `archived`, `pinned`, normalized `muteEndTime`, and `unreadCount` via `messageRepository.updateChatState()` and broadcasts `"chat_update"`
     - `"groups.update"` -> `handleGroupsUpdate(...)`
     - `"group-participants.update"` -> `handleGroupParticipantsUpdate(...)`
     - `"call"` -> `handleIncomingCalls(...)` (Anti-Call auto-reject + optional auto-blacklist & WA block)

### `async sendMessage(agentName: string, recipientJid: string, content: AnyMessageContent, options?: MiscMessageGenerationOptions): Promise<WAMessage>`
- **Logic**: Validates active socket (throws `Error("Agent '...' is not connected")` if missing), appends `@s.whatsapp.net` to raw digit recipients, awaits `sock.sendMessage()`, caches full sent `WAMessage` in `messageStore` and persists Poll/Event `messageSecret` via `cacheAndPersistInteractiveMessage()`, parses outgoing metadata via `parseOutgoingContent()`, resolves group subject if applicable, persists `MessageRecord` (`status: "sent"`) in `messageRepository.saveMessage()`, and broadcasts `"message_new"`.

### Accessors
- `getSock(agentName: string): WASocket | undefined`
- `getAgentSession(agentName: string): AgentSession | undefined`
- `getAllAgentSessions(): AgentSession[]`

### `async stopSock(agentName: string): Promise<void>`
Marks `isStopping`, clears `reconnectAttempts` and `consecutive405Attempts`, ends `sock.end(undefined)`, awaits `closeAuthState(safeAgentId)` to flush queued keys/creds, resets `sessionInfo` (`status: "disconnected"`), updates PostgreSQL status, and broadcasts `"status_change"`.

### `async shutdownAll(): Promise<void>`
Called from `src/index.ts` on `SIGINT`/`SIGTERM`: adds every active/auth-tracked `safeAgentId` to `isStopping`, cleanly ends all sockets (`sock.end(undefined)`), awaits `closeAuthState()` on all tracked handles, and calls `flushAllActivePostgresAuth()` before exit.

### `async reconnectAgent(agentName: string, phoneNumber?: string): Promise<{ sock: WASocket; session: AgentSession }>`
Calls `stopSock`, waits `500ms`, clears `isStopping`, and calls `startSock`.

### `async bootAllAgents(): Promise<void>`
Queries `agentRepository.findAllAgents()` on server startup and boots every agent whose DB `status` is `"connected"` or `"connecting"`. Errors per agent are caught and logged.

### `async deleteAgent(agentName: string): Promise<void>`
Stops socket, waits `300ms`, wipes `auth.credentials`/`auth.keys` via `clearSession()`, removes PostgreSQL agent records via `agentRepository.deleteAgentRecord(agentName)`, and removes `sessionStates` entry.

### `async downloadMessageMedia(agentName: string, msgId: string, jid?: string): Promise<{ buffer: Buffer; mimetype: string } | null>`
Looks up `rawMsg` via `findStoredMessage(msgId, jid)`, unwraps nested/custom media envelopes (including `audioStickerMessage`, `ephemeralMessage`, `deviceSentMessage`, `ptvMessage`) via `resolveDownloadableMediaMessage()` in [[Hoshino-Backend/modules/baileys/utils/soundSticker|soundSticker.ts]], returns `null` immediately when no downloadable media locator exists, downloads/decrypts buffer via `downloadMediaMessage` (with `reuploadRequest` fallback), and logs expected unavailable states at `logger.warn()` via `isExpectedUnavailableMediaError()` while logging unexpected failures at `logger.error()`.

### `async getProfilePictureUrl(agentName: string, jid: string): Promise<string | null>`
Calls `sock.profilePictureUrl(jid, "preview", 8_000)` with a bounded 8s timeout (avoiding 60s `defaultQueryTimeoutMs` hangs), catching privacy/not-found exceptions cleanly and returning `null`.
