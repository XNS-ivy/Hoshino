---
tags: [memory, backend, baileys, handlers, message]
aliases: [MessageHandler, handleMessagesUpsert]
updated: 2026-12-09
---

# 💬 Baileys Message Handler (`message.handler.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/handlers/message.handler.ts](../../../../../Hoshino-Backend/src/modules/baileys/handlers/message.handler.ts)

> [!NOTE]
> Entry pipeline for every `messages.upsert` event emitted by Baileys: caches raw payloads for media/quote retrieval, normalizes incoming content for dashboard storage, persists to PostgreSQL, broadcasts real-time updates to WebSocket clients, emits analytics telemetry, and dispatches command evaluation.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/repositories/message.repository|messageRepository]], [[Hoshino-Backend/services/analytics|analytics]], [[Hoshino-Backend/services/commandLoader|commandLoader]], [[Hoshino-Backend/services/wsManager|wsManager]], [[Hoshino-Backend/utils/logger|logger]], [[Hoshino-Backend/modules/baileys/utils/groupHelper|groupHelper]], [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|interactiveMessages]], [[Hoshino-Backend/modules/baileys/utils/messageParser|messageParser]], [[Hoshino-Backend/modules/baileys/utils/socketAutomations|socketAutomations]]
- **External**: `baileys` (`MessageUpsertType`, `WAMessage`, `WAMessageStubType`, `WASocket`), `@cacheable/node-cache` (`NodeCache`), `pino` (`Logger`)

---

## 📦 Interfaces

### `MessageHandlerContext`
```ts
export interface MessageHandlerContext {
	sock: WASocket
	safeAgentId: string
	groupCache: NodeCache<unknown>
	messageStore: Map<string, proto.IMessage | WAMessage>
	baileysLogger: Logger
}
```

---

## 🔧 Functions

### `handleMessagesUpsert(upsert: { messages: WAMessage[]; type: MessageUpsertType }, ctx: MessageHandlerContext): Promise<void>`
- **Purpose**: Processes incoming and outgoing WhatsApp messages sequentially per upsert batch with per-message error isolation.
- **Step-by-Step Pipeline**:
  1. **Guards, CIPHERTEXT Logging & Status Broadcast**: Wraps each message inside `try/catch` (logging failures via `logger.error` without aborting later messages in the batch). Logs server-withheld ViewOnce stubs (`msg.key.isViewOnce` / `view_once_unavailable_fanout`) at `logger.debug`, logs undecryptable `WAMessageStubType.CIPHERTEXT` stubs or unexpected missing-payload messages via `logger.warn` (`key.id`, `remoteJid`, `participant`, `messageStubParameters`), and skips empty payloads or missing `remoteJid`. Processes `status@broadcast` Stories via `handleIncomingStatusBroadcast()` (auto-view / emoji react) without inserting Story rows into `public.messages`.
  2. **Media/Quote, Protocol & Reaction Deduplication**: Skips noisy timeline inserts for `encEventResponseMessage` and `protocolMessage` (`REVOKE` / `MESSAGE_EDIT`); attaches incoming `reactionMessage` directly onto the target row via `messageRepository.recordReactionOnMessage()` and broadcasts `"message_update"`. Otherwise caches full `msg` (`WAMessage`) via `storeCachedMessage(messageStore, jid, msg)` (`${jid}:${id}` + `fromMe` scope), persists incoming Poll/Event creation payloads via `cacheAndPersistInteractiveMessage()`, and handles eager/fallback `pollUpdateMessage` decryption (`handleIncomingPollVote()`, deduplicated against `messages.update`). Also intercepts both `status@broadcast` and `isGroupStatus` updates via `handleIncomingStatusBroadcast()`.
  3. **Message & Quote Parsing**: Invokes `parseIncomingMessage(msg.message)` and `extractQuotedContext(msg.message)` (attached onto `contentData.quoted` if present).
  4. **Group Resolution**: Calls `resolveGroupSubject(jid, sock, groupCache)` so group chats store their current subject name.
  5. **Record Construction**: Builds `MessageRecord` with `status: msg.key.fromMe ? "sent" : "received"`, timestamp converted from `msg.messageTimestamp * 1000`, and fallback `pushName` formatted as `+<user>`.
  6. **Persistence & Realtime Push**: Awaits `messageRepository.saveMessage(record, groupSubject)` and emits `wsManager.broadcast({ type: "message_new", agentId: safeAgentId, payload: record })`.
  7. **Analytics Tracking**: Calls non-blocking `analytics.track()` with `eventName: record.fromMe ? "message_sent" : "message_received"`, `category: "whatsapp"`, `platform: "whatsapp"`, `userId` (null if `fromMe`), `displayName` (null if `fromMe`), `chatJid: jid`, and `params: { messageType, isGroup, hasQuoted, groupName }`.
  8. **Auto-Read & Command Dispatch**: Invokes non-blocking `maybeAutoReadMessage(safeAgentId, sock, msg)` (when `autoRead` is enabled) and triggers `void commandLoader.executeMessage(safeAgentId, sock, msg)`.
