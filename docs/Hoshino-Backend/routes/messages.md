---
tags: [memory, backend, routes, messaging, websocket, rest]
aliases: [MessageRoutes, messages.ts, Messaging API]
updated: 2026-12-11
---

# 💬 Messaging & Real-Time Endpoints (`src/routes/messages.ts`)

**Source Code**: [Hoshino-Backend/src/routes/messages.ts](../../../Hoshino-Backend/src/routes/messages.ts)

> [!NOTE]
> Exposes Elysia routes under `/api/agents/:id` for WebSocket streaming, rich WhatsApp message dispatch (9 types including Sticker, Voice Note PTT, Poll, and local base64 media), message-level actions (React, Edit, Delete, Pin/Unpin), `sock.chatModify` thread actions, decrypted media downloads, and avatars.

---

## 📋 Complete Endpoint Reference

### 1. WebSocket Real-Time Stream
- `WS /api/agents/:id/ws`: Registers subscribers via [[Hoshino-Backend/services/wsManager|wsManager]] streaming `message_new`, `message_update`, `chat_update`, `status_change`, `qr_code`, and `pairing_code`.

### 2. Message Dispatch (`POST /api/agents/:id/messages`)
Delegates payload construction and quoted context lookup to [[Hoshino-Backend/modules/baileys/utils/chatConsoleHelper|chatConsoleHelper]]:
- Supports **9 types**: `text`, `image`, `video` (optional `gifPlayback`), `document`, `sticker` (auto-converted via `makeSticker`/`makeAnimatedSticker`), `audio` (Voice Note Ogg/Opus `ptt: true` + `getAudioWaveform`, or raw MP3), `location`, `contact`, and `poll` (`poll: { name, options, selectableCount }`).
- Accepts either `http(s)` `mediaUrl` OR base64 `mediaBase64` (`data:...;base64,...` or raw base64 up to 25 MB).
- Supports `quotedMsgId` resolved via RAM `messageStore` first or DB reconstruction fallback.

### 3. Message-Level Actions (`POST /api/agents/:id/messages/:msgId/action`)
- **`react`**: Calls `sock.sendMessage(jid, { react: { text: emoji, key } })`, updates target message `content.reactions`, broadcasts `"message_update"`.
- **`edit`**: Validates ownership (`targetKey.fromMe`) and non-empty text, calls `sock.sendMessage(jid, { text, edit: key })`, sets `edited: true` in DB, broadcasts `"message_update"`.
- **`delete`**: Validates ownership (`targetKey.fromMe`), revokes for everyone via `sock.sendMessage(jid, { delete: key })`, marks `content.deleted = true`, broadcasts `"message_update"`.
- **`pin` / `unpin`**: Calls `PinInChat` (`PIN_FOR_ALL` with `"24h" | "7d" | "30d"` or `UNPIN_FOR_ALL`), updates `content.isPinned`, broadcasts `"message_update"`.

### 4. Chat Thread Management (`PATCH /api/agents/:id/chats/:jid` & History)
- `PATCH /api/agents/:id/chats/:jid`: Validates a non-empty `LastMessageList` via `buildLastMessageListForChat()` before executing `sock.chatModify` for `{ archive, lastMessages }`, `{ pin }`, `{ mute }`, or `{ markRead, lastMessages }`, persists to `public.chats`, and broadcasts `"chat_update"`.
- `GET /api/agents/:id/chats`: Returns chat threads sorted with pinned conversations first.
- `GET /api/agents/:id/chats/:jid/messages`: Returns paginated chat history and marks chat read locally.
- `POST /api/agents/:id/chats/:jid/read`: Local unread count reset.
- `POST /api/agents/:id/chats/:jid/summarize`: Generates a privacy-first on-device digest (`summary`, `keyTopics`, `actionItems`) via [[Hoshino-Backend/utils/localLlm|localLlm]] & [[Hoshino-Backend/utils/privacyTriage|privacyTriage]] without marking the chat as read (`503 LOCAL_LLM_UNAVAILABLE` when offline).

### 5. Decrypted Media & Avatar Streaming
- `GET /api/agents/:id/messages/:msgId/media?jid=...`: Calls `socketManager.downloadMessageMedia(id, msgId, jid)`.
- `GET /api/agents/:id/avatar?jid=...`: Fetches contact/group avatar preview URL.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/modules/baileys/socket|socketManager]], [[Hoshino-Backend/modules/baileys/utils/chatConsoleHelper|chatConsoleHelper]], [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|PIN_DURATION_MAP]], [[Hoshino-Backend/repositories/message.repository|messageRepository]], [[Hoshino-Backend/services/wsManager|wsManager]]
