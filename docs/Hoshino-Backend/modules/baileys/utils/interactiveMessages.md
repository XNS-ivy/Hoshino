---
tags: [memory, backend, baileys, utils, interactive, poll, event, pin]
aliases: [InteractiveMessages, interactiveMessages.ts, handleIncomingPollVote, handleMessagesUpdateEvents]
updated: 2026-12-09
---

# 🗳️ Baileys Interactive Messages Utility (`interactiveMessages.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts)

> [!NOTE]
> Central engine handling interactive Poll/Event persistence (`messageSecret`), eager + fallback `pollUpdateMessage` vote decryption (deduplicated cleanly against Baileys `7.2.0` `processMessageAddon` -> `messages.update`), `encEventResponseMessage` RSVP aggregation, date/poll argument parsing, and PinInChat execution.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/repositories/interactive.repository|interactiveRepository]], [[Hoshino-Backend/repositories/command.repository|commandRepository]], [[Hoshino-Backend/services/analytics|analytics]], [[Hoshino-Backend/utils/logger|logger]], [[Hoshino-Backend/modules/baileys/utils/groupModeration|groupModeration]]
- **External**: `baileys` (`decryptPollVote`, `getAggregateVotesInPollMessage`, `getInteractiveResponse`, `getKeyAuthor`, `jidNormalizedUser`, `normalizeMessageContent`, `proto`, `toNumber`, `updateMessageWithEventResponse`, `updateMessageWithPollUpdate`)
- **Consumers**: [[Hoshino-Backend/modules/baileys/socket|socket.ts]], [[Hoshino-Backend/modules/baileys/handlers/message.handler|message.handler.ts]], [[Hoshino-Backend/commands/utility/poll|poll.ts]], [[Hoshino-Backend/commands/utility/pollresult|pollresult.ts]], [[Hoshino-Backend/commands/utility/event|event.ts]], [[Hoshino-Backend/commands/utility/eventresult|eventresult.ts]], [[Hoshino-Backend/commands/utility/pinmsg|pinmsg.ts]], [[Hoshino-Backend/commands/utility/unpinmsg|unpinmsg.ts]]

---

## 📦 Exported Types & Helpers
- **`ExtractedInteractiveMeta`**: `{ kind: InteractiveKind; title: string; normalizedProto: proto.IMessage }`
- **`extractInteractiveMeta(rawMessage)`**: Unwraps `normalizeMessageContent` while preserving outer `messageContextInfo.messageSecret` for Poll (`pollCreationMessage*`) and Event (`eventMessage`) envelopes.
- **`cacheAndPersistInteractiveMessage(agentId, sock, fullMsg)`**: Resolves canonical creator JID (`lidMapping.getPNForLID`) and persists `InteractiveRecord` via [[Hoshino-Backend/repositories/interactive.repository|interactiveRepository]].
- **`extractInteractiveCommandInput(rawMessage)`**: Extracts trimmed command payload (`id`) from incoming button, template, list, or native-flow replies via `getInteractiveResponse()`.
- **`ResolveStoredMessageOptions`**: `{ expectedFromMe?: boolean; requireFromMe?: boolean; ownJids?: ReadonlyArray<string | null | undefined> }` filtering `fromMe` mismatches and protecting Baileys retry-receipt lookups (`GHSA-mchp-4q3r-rw7m`) while preserving `fromMe: false` pre-upgrade fallback (`7.2.0`).
- **`storeCachedMessage(store, jid, msg)`** & **`getCachedMessage(store, jid, msgId, expectedFromMe?)`**: Stores/reads cached messages under both legacy `${jid}:${id}` and `fromMe`-scoped `:me`/`:them` keys cleanly.
- **`resolveStoredProtoMessage(agentId, jid, msgId, messageStore, options?)`**: Resolves Poll/Event `proto.IMessage` (with `messageSecret`) from RAM `messageStore` first via `getCachedMessage()`, falling back cleanly to PostgreSQL `public.interactive_messages` (validating `creatorJid` ownership when `requireFromMe` or `expectedFromMe` is set) and rehydrating memory cache after restarts.
- **`handleIncomingPollVote(agentId, sock, msg, messageStore)`**: Decrypts `msg.message.pollUpdateMessage` payloads arriving via `messages.upsert` across PN/LID creator & voter candidates (`resolveLidAndPnCandidates`), persists decrypted votes, marks vote ID handled to prevent duplicate SQL writes in `messages.update`, updates `messageStore`, and records `poll_vote_received` analytics.
- **`PIN_DURATION_MAP`**: Shared pin duration lookup mapping `"24h"`, `"7d"`, `"30d"` presets to PinInChat seconds (`86400`, `604800`, `2592000`), reused by [[Hoshino-Backend/routes/messages|messages.ts]] and pin commands.
- **`handleMessagesUpdateEvents(updates, ctx)`**: Processes `messages.update` batches for `WAMessageStatus.ERROR` NACKs (patching `public.messages.status = "failed"`, broadcasting `message_update`, and invoking [[Hoshino-Backend/modules/baileys/utils/commandMenuPanel|handleInteractiveSendNackFallback()]] for rejected interactive panels), `pollUpdates` (persisting & tracking votes not already consumed during `messages.upsert`), `eventResponses` (recording `event_rsvp_received` analytics), `WAMessageStubType.REVOKE` deletions, and `editedMessage` PostgreSQL/RAM sync + WebSocket `"message_update"` broadcasts; also runs `handleGroupModeration()` (Anti-Link & Anti-Toxic) on edited non-`fromMe` group messages when `botEnabled` is active.
- **`formatPollResultText(record, meId?)`**: Formats vote tallies with percentage bars and normalized `@mentions` using `getAggregateVotesInPollMessage`.
- **`formatEventResultText(record, meId?)`**: Normalizes RSVP responses across `baileys` `process-message` (`response.response`), `WAProto` (`eventResponseMessage.response`), and stringified `eventResponse` (`GOING` / `MAYBE` / `NOT_GOING`).
- **`parsePollInput(rawText)`** & **`parseEventDateTime(rawInput, now?)`**: Deterministic parsers for Poll creation flags (`--multi` / `-m`) and Event dates (`+30m`, `+2h`, `20:00`, `besok 19:30`, `DD/MM/YYYY HH:MM`, `YYYY-MM-DD HH:MM`).
- **`resolveInteractiveTarget(ctx, kind)`** & **`executePinMessageAction(ctx, args, mode, messageStore)`**: Lookup helper for quoted/latest interactive record and shared `pinInChatMessage` sender (`PIN_FOR_ALL` with `24h` / `7d` / `30d` or `UNPIN_FOR_ALL`).
