---
tags: [memory, backend, repositories, interactive, poll, event]
aliases: [InteractiveRepository, interactive.repository.ts]
updated: 2026-12-02
---

# 🗳️ Interactive Message Repository (`src/repositories/interactive.repository.ts`)

**Source Code**: [Hoshino-Backend/src/repositories/interactive.repository.ts](../../../Hoshino-Backend/src/repositories/interactive.repository.ts)

> [!NOTE]
> Persists native WhatsApp Poll and Event creation payloads (with binary `messageSecret` encoded cleanly through Baileys `BufferJSON`) and decrypted vote / RSVP update arrays inside `public.interactive_messages`.

---

## 📋 Class Overview: `InteractiveRepository` (Singleton)
- **Workspace Path**: `Hoshino-Backend/src/repositories/interactive.repository.ts`
- **Global Instance**: `interactiveRepository = InteractiveRepository.getInstance()`
- **Primary Table**: `public.interactive_messages`

---

## 📦 Exported Types
- **`InteractiveKind`**: `"poll" | "event"`
- **`InteractiveRecord`**: `{ agentId, jid, messageId, kind, creatorJid, title, messageJson: proto.IMessage, updatesJson: (proto.IPollUpdate | proto.IEventResponse)[], createdAt, updatedAt }`

---

## 🛠️ Complete Method Reference
1. **`saveInteractiveMessage(input)`**: Upserts a Poll or Event `proto.IMessage` serialized with `JSON.stringify(message, BufferJSON.replacer)` so `Uint8Array` secrets survive PostgreSQL round-trips.
2. **`getInteractiveMessage(agentId, jid, messageId)`**: Fetches a specific record and revives JSONB fields via `BufferJSON.reviver`.
3. **`getLatestInteractiveMessage(agentId, jid, kind)`**: Fetches the newest `"poll"` or `"event"` record in the specified chat (`ORDER BY created_at DESC LIMIT 1`).
4. **`upsertPollVote(agentId, jid, messageId, pollUpdate)`**: Merges decrypted vote via Baileys `updateMessageWithPollUpdate()` and persists updated `updates_json`.
5. **`upsertEventResponse(agentId, jid, messageId, eventResponse)`**: Merges RSVP response via Baileys `updateMessageWithEventResponse()` and persists updated `updates_json`.
