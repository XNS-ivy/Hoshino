---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts`

**Source**: [interactiveMessages.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 1112
- **Symbols**: 24

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `NormalizedEventRsvp` | `type` | [L33-L38](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L33-L38) | `type NormalizedEventRsvp = "GOING" \| "NOT_GOING" \| "MAYBE"` |
| `LooseEventResponse` | `type` | [L35-L38](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L35-L38) | `type LooseEventResponse = proto.IEventResponse & {` |
| `resolveEventResponseBucket` | `function` | [L40-L69](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L40-L69) | `function resolveEventResponseBucket(` |
| `ExtractedInteractiveMeta` | `interface` | [L71-L75](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L71-L75) | `export interface ExtractedInteractiveMeta {` |
| `extractInteractiveMeta` | `function` | [L80-L115](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L80-L115) | Extracts Poll or Event metadata and preserves messageContextInfo (messageSecret) from a proto.IMessage. |
| `resolveCanonicalCreatorJid` | `function` | [L120-L146](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L120-L146) | Resolves the canonical WhatsApp JID of a message creator (preferring PN when mapped). |
| `cacheAndPersistInteractiveMessage` | `function` | [L151-L173](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L151-L173) | Caches a sent/received message in memory and persists Polls/Events with messageSecret to PostgreSQL. |
| `extractInteractiveCommandInput` | `function` | [L179-L185](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L179-L185) | Extracts a command trigger payload ('id') from incoming WhatsApp button, list, template, or native-flow replies via Baileys 'getInteractiveResponse()'. |
| `ResolveStoredMessageOptions` | `interface` | [L187-L191](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L187-L191) | `export interface ResolveStoredMessageOptions {` |
| `makePollVoteDedupeKey` | `function` | [L196-L202](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L196-L202) | `function makePollVoteDedupeKey(` |
| `markHandledPollVote` | `function` | [L204-L215](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L204-L215) | `function markHandledPollVote(` |
| `consumeHandledPollVote` | `function` | [L217-L227](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L217-L227) | `function consumeHandledPollVote(` |
| `storeCachedMessage` | `function` | [L233-L244](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L233-L244) | Stores a WAMessage in memory under both the legacy '${jid}:${id}' key and a strict 'fromMe'-scoped suffix (':me' / ':them') as recommended by Baileys v7.2.0+. |
| `getCachedMessage` | `function` | [L250-L272](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L250-L272) | Resolves a cached WAMessage from 'messageStore', enforcing exact 'fromMe' scoping when requested while falling back cleanly to legacy '${jid}:${id}' entries. |
| `resolveStoredProtoMessage` | `function` | [L278-L357](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L278-L357) | Resolves a stored proto.IMessage from memory store first, falling back to PostgreSQL interactive_messages. Enforces strict 'fromMe' / ownership boundaries per Baileys v7.2.0 'getMessage' semantics. |
| `resolveLidAndPnCandidates` | `function` | [L359-L396](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L359-L396) | `async function resolveLidAndPnCandidates(` |
| `handleIncomingPollVote` | `function` | [L401-L535](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L401-L535) | Decrypts incoming pollUpdateMessage payloads arriving via messages.upsert and persists tally updates. |
| `handleMessagesUpdateEvents` | `function` | [L540-L546](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L540-L546) | Handles Baileys 'messages.update' batches for pollVotes, eventResponses, and in-place edits. |
| `formatPollResultText` | `function` | [L761-L764](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L761-L764) | Aggregates and formats Poll vote counts + voter mentions cleanly for WhatsApp display. |
| `formatEventResultText` | `function` | [L816-L819](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L816-L819) | Aggregates and formats Event RSVP responses cleanly for WhatsApp display. |
| `parsePollInput` | `function` | [L884-L888](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L884-L888) | Parses pipe-delimited Poll command arguments cleanly ('question \| opt1 \| opt2 ...' + optional '--multi'). |
| `parseEventDateTime` | `function` | [L919-L1008](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L919-L1008) | Parses natural user date/time expressions (YYYY-MM-DD HH:MM, DD/MM/YYYY HH:MM, HH:MM, besok HH:MM, +2h). |
| `resolveInteractiveTarget` | `function` | [L1028-L1049](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L1028-L1049) | Resolves a stored Poll or Event record either from a replied message or the latest record in chat. |
| `executePinMessageAction` | `function` | [L1054-L1111](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L1054-L1111) | Shared handler for pinning or unpinning a replied chat message using Baileys PinInChatMessage. |
