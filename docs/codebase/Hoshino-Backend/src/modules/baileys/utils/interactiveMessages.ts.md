---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-31
---

# `Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts`

**Source**: [interactiveMessages.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 1125
- **Symbols**: 24

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `NormalizedEventRsvp` | `type` | [L34-L39](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L34-L39) | `type NormalizedEventRsvp = "GOING" \| "NOT_GOING" \| "MAYBE"` |
| `LooseEventResponse` | `type` | [L36-L39](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L36-L39) | `type LooseEventResponse = proto.IEventResponse & {` |
| `resolveEventResponseBucket` | `function` | [L41-L70](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L41-L70) | `function resolveEventResponseBucket(` |
| `ExtractedInteractiveMeta` | `interface` | [L72-L76](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L72-L76) | `export interface ExtractedInteractiveMeta {` |
| `extractInteractiveMeta` | `function` | [L81-L116](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L81-L116) | Extracts Poll or Event metadata and preserves messageContextInfo (messageSecret) from a proto.IMessage. |
| `resolveCanonicalCreatorJid` | `function` | [L121-L147](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L121-L147) | Resolves the canonical WhatsApp JID of a message creator (preferring PN when mapped). |
| `cacheAndPersistInteractiveMessage` | `function` | [L152-L174](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L152-L174) | Caches a sent/received message in memory and persists Polls/Events with messageSecret to PostgreSQL. |
| `extractInteractiveCommandInput` | `function` | [L180-L186](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L180-L186) | Extracts a command trigger payload ('id') from incoming WhatsApp button, list, template, or native-flow replies via Baileys 'getInteractiveResponse()'. |
| `ResolveStoredMessageOptions` | `interface` | [L188-L192](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L188-L192) | `export interface ResolveStoredMessageOptions {` |
| `makePollVoteDedupeKey` | `function` | [L197-L203](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L197-L203) | `function makePollVoteDedupeKey(` |
| `markHandledPollVote` | `function` | [L205-L216](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L205-L216) | `function markHandledPollVote(` |
| `consumeHandledPollVote` | `function` | [L218-L228](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L218-L228) | `function consumeHandledPollVote(` |
| `storeCachedMessage` | `function` | [L234-L245](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L234-L245) | Stores a WAMessage in memory under both the legacy '${jid}:${id}' key and a strict 'fromMe'-scoped suffix (':me' / ':them') as recommended by Baileys v7.2.0+. |
| `getCachedMessage` | `function` | [L251-L273](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L251-L273) | Resolves a cached WAMessage from 'messageStore', enforcing exact 'fromMe' scoping when requested while falling back cleanly to legacy '${jid}:${id}' entries. |
| `resolveStoredProtoMessage` | `function` | [L279-L358](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L279-L358) | Resolves a stored proto.IMessage from memory store first, falling back to PostgreSQL interactive_messages. Enforces strict 'fromMe' / ownership boundaries per Baileys v7.2.0 'getMessage' semantics. |
| `resolveLidAndPnCandidates` | `function` | [L360-L397](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L360-L397) | `async function resolveLidAndPnCandidates(` |
| `handleIncomingPollVote` | `function` | [L402-L536](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L402-L536) | Decrypts incoming pollUpdateMessage payloads arriving via messages.upsert and persists tally updates. |
| `handleMessagesUpdateEvents` | `function` | [L541-L547](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L541-L547) | Handles Baileys 'messages.update' batches for pollVotes, eventResponses, and in-place edits. |
| `formatPollResultText` | `function` | [L774-L777](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L774-L777) | Aggregates and formats Poll vote counts + voter mentions cleanly for WhatsApp display. |
| `formatEventResultText` | `function` | [L829-L832](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L829-L832) | Aggregates and formats Event RSVP responses cleanly for WhatsApp display. |
| `parsePollInput` | `function` | [L897-L901](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L897-L901) | Parses pipe-delimited Poll command arguments cleanly ('question \| opt1 \| opt2 ...' + optional '--multi'). |
| `parseEventDateTime` | `function` | [L932-L1021](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L932-L1021) | Parses natural user date/time expressions (YYYY-MM-DD HH:MM, DD/MM/YYYY HH:MM, HH:MM, besok HH:MM, +2h). |
| `resolveInteractiveTarget` | `function` | [L1041-L1062](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L1041-L1062) | Resolves a stored Poll or Event record either from a replied message or the latest record in chat. |
| `executePinMessageAction` | `function` | [L1067-L1124](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L1067-L1124) | Shared handler for pinning or unpinning a replied chat message using Baileys PinInChatMessage. |
