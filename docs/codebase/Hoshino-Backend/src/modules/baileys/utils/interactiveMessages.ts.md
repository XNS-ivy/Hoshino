---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts`

**Source**: [interactiveMessages.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 877
- **Symbols**: 17

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `NormalizedEventRsvp` | `type` | [L29-L34](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L29-L34) | `type NormalizedEventRsvp = "GOING" \| "NOT_GOING" \| "MAYBE"` |
| `LooseEventResponse` | `type` | [L31-L34](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L31-L34) | `type LooseEventResponse = proto.IEventResponse & {` |
| `resolveEventResponseBucket` | `function` | [L36-L65](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L36-L65) | `function resolveEventResponseBucket(` |
| `ExtractedInteractiveMeta` | `interface` | [L67-L71](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L67-L71) | `export interface ExtractedInteractiveMeta {` |
| `extractInteractiveMeta` | `function` | [L76-L111](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L76-L111) | Extracts Poll or Event metadata and preserves messageContextInfo (messageSecret) from a proto.IMessage. |
| `resolveCanonicalCreatorJid` | `function` | [L116-L142](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L116-L142) | Resolves the canonical WhatsApp JID of a message creator (preferring PN when mapped). |
| `cacheAndPersistInteractiveMessage` | `function` | [L147-L169](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L147-L169) | Caches a sent/received message in memory and persists Polls/Events with messageSecret to PostgreSQL. |
| `resolveStoredProtoMessage` | `function` | [L174-L216](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L174-L216) | Resolves a stored proto.IMessage from memory store first, falling back to PostgreSQL interactive_messages. |
| `resolveLidAndPnCandidates` | `function` | [L218-L255](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L218-L255) | `async function resolveLidAndPnCandidates(` |
| `handleIncomingPollVote` | `function` | [L260-L394](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L260-L394) | Decrypts incoming pollUpdateMessage payloads arriving via messages.upsert and persists tally updates. |
| `handleMessagesUpdateEvents` | `function` | [L399-L405](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L399-L405) | Handles Baileys 'messages.update' batches for pollVotes, eventResponses, and in-place edits. |
| `formatPollResultText` | `function` | [L526-L529](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L526-L529) | Aggregates and formats Poll vote counts + voter mentions cleanly for WhatsApp display. |
| `formatEventResultText` | `function` | [L581-L584](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L581-L584) | Aggregates and formats Event RSVP responses cleanly for WhatsApp display. |
| `parsePollInput` | `function` | [L649-L653](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L649-L653) | Parses pipe-delimited Poll command arguments cleanly ('question \| opt1 \| opt2 ...' + optional '--multi'). |
| `parseEventDateTime` | `function` | [L684-L773](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L684-L773) | Parses natural user date/time expressions (YYYY-MM-DD HH:MM, DD/MM/YYYY HH:MM, HH:MM, besok HH:MM, +2h). |
| `resolveInteractiveTarget` | `function` | [L793-L814](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L793-L814) | Resolves a stored Poll or Event record either from a replied message or the latest record in chat. |
| `executePinMessageAction` | `function` | [L819-L876](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L819-L876) | Shared handler for pinning or unpinning a replied chat message using Baileys PinInChatMessage. |
