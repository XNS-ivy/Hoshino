---
tags: [memory, backend, repositories, messages, chats]
aliases: [MessageRepository, message.repository.ts]
updated: 2026-12-02
---

# 💬 Message & Chat Repository (`src/repositories/message.repository.ts`)

**Source Code**: [Hoshino-Backend/src/repositories/message.repository.ts](../../../Hoshino-Backend/src/repositories/message.repository.ts)

> [!NOTE]
> Manages inbound/outbound messages (`public.messages`), chat thread state (`public.chats` with pinned/archived/mute metadata), unread tracking, reactions/edits/revokes patching, and `chatModify` history queries.

---

## 📦 Exported Types & Interfaces
- **`MessageType`**: `"text" | "image" | "video" | "audio" | "sticker" | "document" | "location" | "contact" | "reaction" | "poll" | "event" | "other"`
- **`MessageDeliveryStatus`**: `"sending" | "sent" | "delivered" | "read" | "received" | "failed"`
- **`MessageRecord`**: `{ id, agentId, jid, fromMe, sender?, pushName?, messageType, content: Record<string, unknown>, status, timestamp }`
- **`ChatRecord`**: `{ agentId, jid, name?, unreadCount, isArchived, isPinned, pinnedAt?, muteUntil?, lastMessageAt, createdAt, updatedAt }`
- **`ChatStatePatch`**: `{ name?, unreadCount?, isArchived?, isPinned?, muteUntil? }`

---

## 🛠️ Complete Method Reference
1. **`saveMessage(msg, groupSubject?)`**: Inserts/upserts message row and updates `public.chats` unread counter & `last_message_at`.
2. **`getPushName(agentId, senderJid)`**: Looks up latest push name recorded for a sender JID/phone.
3. **`getChatsByAgent(agentId)`**: Fetches chat threads ordered by `is_pinned DESC, pinned_at DESC NULLS LAST, last_message_at DESC`.
4. **`getChatByJid(agentId, jid)`**: Fetches a single `ChatRecord` with normalized `muteUntil` number/null.
5. **`updateChatState(agentId, jid, patch: ChatStatePatch)`**: Upserts `is_archived`, `is_pinned`, `pinned_at`, `mute_until`, `unread_count`, and `name`.
6. **`getMessagesByChat(agentId, jid, limit = 50, offset = 0)`**: Fetches paginated chat history sorted chronologically ascending using `normalizeStoredContent()`.
7. **`getRecentMessagesForChat(agentId, jid, limit = 5)`**: Fetches oldest-to-newest recent messages for building verified `LastMessageList` arrays.
8. **`markChatAsRead(agentId, jid)`**: Resets `unread_count = 0`.
9. **`findContactsByAgent(agentId)`**: Returns unique `@s.whatsapp.net` contacts.
10. **`getMessageById(agentId, messageId)`**: Fetches single normalized `MessageRecord`.
11. **`patchMessageContent(agentId, messageId, updater)`**: Atomically transforms and persists JSONB content/status for message edits, revokes, reactions, and pins.
12. **`recordReactionOnMessage(agentId, targetMsgId, reactorJid, emoji)`**: Updates `content.reactions[reactorJid]` (or removes when empty string) via `patchMessageContent()`.
