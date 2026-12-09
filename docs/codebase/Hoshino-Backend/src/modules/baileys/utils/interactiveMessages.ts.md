---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts`

**Source**: [interactiveMessages.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 1059
- **Symbols**: 23

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `NormalizedEventRsvp` | `type` | [L30-L35](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L30-L35) | `type NormalizedEventRsvp = "GOING" \| "NOT_GOING" \| "MAYBE"` |
| `LooseEventResponse` | `type` | [L32-L35](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L32-L35) | `type LooseEventResponse = proto.IEventResponse & {` |
| `resolveEventResponseBucket` | `function` | [L37-L66](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L37-L66) | `function resolveEventResponseBucket(` |
| `ExtractedInteractiveMeta` | `interface` | [L68-L72](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L68-L72) | `export interface ExtractedInteractiveMeta {` |
| `extractInteractiveMeta` | `function` | [L77-L112](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L77-L112) | Extracts Poll or Event metadata and preserves messageContextInfo (messageSecret) from a proto.IMessage. |
| `resolveCanonicalCreatorJid` | `function` | [L117-L143](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L117-L143) | Resolves the canonical WhatsApp JID of a message creator (preferring PN when mapped). |
| `cacheAndPersistInteractiveMessage` | `function` | [L148-L170](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L148-L170) | Caches a sent/received message in memory and persists Polls/Events with messageSecret to PostgreSQL. |
| `ResolveStoredMessageOptions` | `interface` | [L172-L176](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L172-L176) | `export interface ResolveStoredMessageOptions {` |
| `makePollVoteDedupeKey` | `function` | [L181-L187](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L181-L187) | `function makePollVoteDedupeKey(` |
| `markHandledPollVote` | `function` | [L189-L200](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L189-L200) | `function markHandledPollVote(` |
| `consumeHandledPollVote` | `function` | [L202-L212](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L202-L212) | `function consumeHandledPollVote(` |
| `storeCachedMessage` | `function` | [L218-L229](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L218-L229) | Stores a WAMessage in memory under both the legacy '${jid}:${id}' key and a strict 'fromMe'-scoped suffix (':me' / ':them') as recommended by Baileys v7.2.0+. |
| `getCachedMessage` | `function` | [L235-L257](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L235-L257) | Resolves a cached WAMessage from 'messageStore', enforcing exact 'fromMe' scoping when requested while falling back cleanly to legacy '${jid}:${id}' entries. |
| `resolveStoredProtoMessage` | `function` | [L263-L342](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L263-L342) | Resolves a stored proto.IMessage from memory store first, falling back to PostgreSQL interactive_messages. Enforces strict 'fromMe' / ownership boundaries per Baileys v7.2.0 'getMessage' semantics. |
| `resolveLidAndPnCandidates` | `function` | [L344-L381](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L344-L381) | `async function resolveLidAndPnCandidates(` |
| `handleIncomingPollVote` | `function` | [L386-L520](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L386-L520) | Decrypts incoming pollUpdateMessage payloads arriving via messages.upsert and persists tally updates. |
| `handleMessagesUpdateEvents` | `function` | [L525-L531](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L525-L531) | Handles Baileys 'messages.update' batches for pollVotes, eventResponses, and in-place edits. |
| `formatPollResultText` | `function` | [L708-L711](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L708-L711) | Aggregates and formats Poll vote counts + voter mentions cleanly for WhatsApp display. |
| `formatEventResultText` | `function` | [L763-L766](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L763-L766) | Aggregates and formats Event RSVP responses cleanly for WhatsApp display. |
| `parsePollInput` | `function` | [L831-L835](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L831-L835) | Parses pipe-delimited Poll command arguments cleanly ('question \| opt1 \| opt2 ...' + optional '--multi'). |
| `parseEventDateTime` | `function` | [L866-L955](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L866-L955) | Parses natural user date/time expressions (YYYY-MM-DD HH:MM, DD/MM/YYYY HH:MM, HH:MM, besok HH:MM, +2h). |
| `resolveInteractiveTarget` | `function` | [L975-L996](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L975-L996) | Resolves a stored Poll or Event record either from a replied message or the latest record in chat. |
| `executePinMessageAction` | `function` | [L1001-L1058](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L1001-L1058) | Shared handler for pinning or unpinning a replied chat message using Baileys PinInChatMessage. |
