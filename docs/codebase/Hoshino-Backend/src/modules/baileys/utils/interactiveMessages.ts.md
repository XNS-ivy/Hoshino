---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts`

**Source**: [interactiveMessages.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 1069
- **Symbols**: 24

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `NormalizedEventRsvp` | `type` | [L31-L36](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L31-L36) | `type NormalizedEventRsvp = "GOING" \| "NOT_GOING" \| "MAYBE"` |
| `LooseEventResponse` | `type` | [L33-L36](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L33-L36) | `type LooseEventResponse = proto.IEventResponse & {` |
| `resolveEventResponseBucket` | `function` | [L38-L67](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L38-L67) | `function resolveEventResponseBucket(` |
| `ExtractedInteractiveMeta` | `interface` | [L69-L73](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L69-L73) | `export interface ExtractedInteractiveMeta {` |
| `extractInteractiveMeta` | `function` | [L78-L113](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L78-L113) | Extracts Poll or Event metadata and preserves messageContextInfo (messageSecret) from a proto.IMessage. |
| `resolveCanonicalCreatorJid` | `function` | [L118-L144](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L118-L144) | Resolves the canonical WhatsApp JID of a message creator (preferring PN when mapped). |
| `cacheAndPersistInteractiveMessage` | `function` | [L149-L171](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L149-L171) | Caches a sent/received message in memory and persists Polls/Events with messageSecret to PostgreSQL. |
| `extractInteractiveCommandInput` | `function` | [L177-L183](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L177-L183) | Extracts a command trigger payload ('id') from incoming WhatsApp button, list, template, or native-flow replies via Baileys 'getInteractiveResponse()'. |
| `ResolveStoredMessageOptions` | `interface` | [L185-L189](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L185-L189) | `export interface ResolveStoredMessageOptions {` |
| `makePollVoteDedupeKey` | `function` | [L194-L200](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L194-L200) | `function makePollVoteDedupeKey(` |
| `markHandledPollVote` | `function` | [L202-L213](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L202-L213) | `function markHandledPollVote(` |
| `consumeHandledPollVote` | `function` | [L215-L225](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L215-L225) | `function consumeHandledPollVote(` |
| `storeCachedMessage` | `function` | [L231-L242](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L231-L242) | Stores a WAMessage in memory under both the legacy '${jid}:${id}' key and a strict 'fromMe'-scoped suffix (':me' / ':them') as recommended by Baileys v7.2.0+. |
| `getCachedMessage` | `function` | [L248-L270](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L248-L270) | Resolves a cached WAMessage from 'messageStore', enforcing exact 'fromMe' scoping when requested while falling back cleanly to legacy '${jid}:${id}' entries. |
| `resolveStoredProtoMessage` | `function` | [L276-L355](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L276-L355) | Resolves a stored proto.IMessage from memory store first, falling back to PostgreSQL interactive_messages. Enforces strict 'fromMe' / ownership boundaries per Baileys v7.2.0 'getMessage' semantics. |
| `resolveLidAndPnCandidates` | `function` | [L357-L394](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L357-L394) | `async function resolveLidAndPnCandidates(` |
| `handleIncomingPollVote` | `function` | [L399-L533](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L399-L533) | Decrypts incoming pollUpdateMessage payloads arriving via messages.upsert and persists tally updates. |
| `handleMessagesUpdateEvents` | `function` | [L538-L544](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L538-L544) | Handles Baileys 'messages.update' batches for pollVotes, eventResponses, and in-place edits. |
| `formatPollResultText` | `function` | [L718-L721](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L718-L721) | Aggregates and formats Poll vote counts + voter mentions cleanly for WhatsApp display. |
| `formatEventResultText` | `function` | [L773-L776](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L773-L776) | Aggregates and formats Event RSVP responses cleanly for WhatsApp display. |
| `parsePollInput` | `function` | [L841-L845](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L841-L845) | Parses pipe-delimited Poll command arguments cleanly ('question \| opt1 \| opt2 ...' + optional '--multi'). |
| `parseEventDateTime` | `function` | [L876-L965](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L876-L965) | Parses natural user date/time expressions (YYYY-MM-DD HH:MM, DD/MM/YYYY HH:MM, HH:MM, besok HH:MM, +2h). |
| `resolveInteractiveTarget` | `function` | [L985-L1006](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L985-L1006) | Resolves a stored Poll or Event record either from a replied message or the latest record in chat. |
| `executePinMessageAction` | `function` | [L1011-L1068](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts#L1011-L1068) | Shared handler for pinning or unpinning a replied chat message using Baileys PinInChatMessage. |
