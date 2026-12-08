---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts`

**Source**: [interactiveMessages.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 904
- **Symbols**: 18

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `NormalizedEventRsvp` | `type` | [L29-L34](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L29-L34) | `type NormalizedEventRsvp = "GOING" \| "NOT_GOING" \| "MAYBE"` |
| `LooseEventResponse` | `type` | [L31-L34](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L31-L34) | `type LooseEventResponse = proto.IEventResponse & {` |
| `resolveEventResponseBucket` | `function` | [L36-L65](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L36-L65) | `function resolveEventResponseBucket(` |
| `ExtractedInteractiveMeta` | `interface` | [L67-L71](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L67-L71) | `export interface ExtractedInteractiveMeta {` |
| `extractInteractiveMeta` | `function` | [L76-L111](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L76-L111) | Extracts Poll or Event metadata and preserves messageContextInfo (messageSecret) from a proto.IMessage. |
| `resolveCanonicalCreatorJid` | `function` | [L116-L142](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L116-L142) | Resolves the canonical WhatsApp JID of a message creator (preferring PN when mapped). |
| `cacheAndPersistInteractiveMessage` | `function` | [L147-L169](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L147-L169) | Caches a sent/received message in memory and persists Polls/Events with messageSecret to PostgreSQL. |
| `ResolveStoredMessageOptions` | `interface` | [L171-L174](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L171-L174) | `export interface ResolveStoredMessageOptions {` |
| `resolveStoredProtoMessage` | `function` | [L180-L243](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L180-L243) | Resolves a stored proto.IMessage from memory store first, falling back to PostgreSQL interactive_messages. When 'requireFromMe' is true (e.g. Baileys retry-receipt handling), incoming third-party messages are filtered out. |
| `resolveLidAndPnCandidates` | `function` | [L245-L282](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L245-L282) | `async function resolveLidAndPnCandidates(` |
| `handleIncomingPollVote` | `function` | [L287-L421](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L287-L421) | Decrypts incoming pollUpdateMessage payloads arriving via messages.upsert and persists tally updates. |
| `handleMessagesUpdateEvents` | `function` | [L426-L432](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L426-L432) | Handles Baileys 'messages.update' batches for pollVotes, eventResponses, and in-place edits. |
| `formatPollResultText` | `function` | [L553-L556](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L553-L556) | Aggregates and formats Poll vote counts + voter mentions cleanly for WhatsApp display. |
| `formatEventResultText` | `function` | [L608-L611](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L608-L611) | Aggregates and formats Event RSVP responses cleanly for WhatsApp display. |
| `parsePollInput` | `function` | [L676-L680](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L676-L680) | Parses pipe-delimited Poll command arguments cleanly ('question \| opt1 \| opt2 ...' + optional '--multi'). |
| `parseEventDateTime` | `function` | [L711-L800](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L711-L800) | Parses natural user date/time expressions (YYYY-MM-DD HH:MM, DD/MM/YYYY HH:MM, HH:MM, besok HH:MM, +2h). |
| `resolveInteractiveTarget` | `function` | [L820-L841](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L820-L841) | Resolves a stored Poll or Event record either from a replied message or the latest record in chat. |
| `executePinMessageAction` | `function` | [L846-L903](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L846-L903) | Shared handler for pinning or unpinning a replied chat message using Baileys PinInChatMessage. |
