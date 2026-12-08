---
tags: [memory, backend, baileys, utils, interactive, poll, event, pin]
aliases: [InteractiveMessages, interactiveMessages.ts, handleIncomingPollVote, handleMessagesUpdateEvents]
updated: 2026-12-09
---

# 🗳️ Baileys Interactive Messages Utility (`interactiveMessages.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts)

> [!NOTE]
> Central engine handling interactive Poll/Event persistence (`messageSecret`), manual `pollUpdateMessage` vote decryption (covering Baileys v7 RC14's disabled poll auto-handler), `encEventResponseMessage` RSVP aggregation, date/poll argument parsing, and PinInChat execution.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/repositories/interactive.repository|interactiveRepository]], [[Hoshino-Backend/repositories/command.repository|commandRepository]], [[Hoshino-Backend/services/analytics|analytics]], [[Hoshino-Backend/utils/logger|logger]]
- **External**: `baileys` (`decryptPollVote`, `getAggregateVotesInPollMessage`, `getKeyAuthor`, `jidNormalizedUser`, `normalizeMessageContent`, `proto`, `toNumber`, `updateMessageWithEventResponse`, `updateMessageWithPollUpdate`)
- **Consumers**: [[Hoshino-Backend/modules/baileys/socket|socket.ts]], [[Hoshino-Backend/modules/baileys/handlers/message.handler|message.handler.ts]], [[Hoshino-Backend/commands/utility/poll|poll.ts]], [[Hoshino-Backend/commands/utility/pollresult|pollresult.ts]], [[Hoshino-Backend/commands/utility/event|event.ts]], [[Hoshino-Backend/commands/utility/eventresult|eventresult.ts]], [[Hoshino-Backend/commands/utility/pinmsg|pinmsg.ts]], [[Hoshino-Backend/commands/utility/unpinmsg|unpinmsg.ts]]

---

## 📦 Exported Types & Helpers
- **`ExtractedInteractiveMeta`**: `{ kind: InteractiveKind; title: string; normalizedProto: proto.IMessage }`
- **`extractInteractiveMeta(rawMessage)`**: Unwraps `normalizeMessageContent` while preserving outer `messageContextInfo.messageSecret` for Poll (`pollCreationMessage*`) and Event (`eventMessage`) envelopes.
- **`cacheAndPersistInteractiveMessage(agentId, sock, fullMsg)`**: Resolves canonical creator JID (`lidMapping.getPNForLID`) and persists `InteractiveRecord` via [[Hoshino-Backend/repositories/interactive.repository|interactiveRepository]].
- **`ResolveStoredMessageOptions`**: `{ requireFromMe?: boolean; ownJids?: ReadonlyArray<string | null | undefined> }` filtering out received third-party payloads on Baileys retry-receipt lookups (`GHSA-mchp-4q3r-rw7m`).
- **`resolveStoredProtoMessage(agentId, jid, msgId, messageStore, options?)`**: Resolves Poll/Event `proto.IMessage` (with `messageSecret`) from RAM `messageStore` first (verifying `key.fromMe === true` when `options.requireFromMe` is set), falling back cleanly to PostgreSQL `public.interactive_messages` (validating `creatorJid` against `ownJids` when `requireFromMe` is set) and rehydrating memory cache after restarts.
- **`handleIncomingPollVote(agentId, sock, msg, messageStore)`**: Decrypts `msg.message.pollUpdateMessage` payloads arriving via `messages.upsert` across PN/LID creator & voter candidates (`resolveLidAndPnCandidates`), persists decrypted votes, updates `messageStore`, and records `poll_vote_received` analytics.
- **`PIN_DURATION_MAP`**: Shared pin duration lookup mapping `"24h"`, `"7d"`, `"30d"` presets to PinInChat seconds (`86400`, `604800`, `2592000`), reused by [[Hoshino-Backend/routes/messages|messages.ts]] and pin commands.
- **`handleMessagesUpdateEvents(updates, ctx)`**: Processes `messages.update` batches for `pollUpdates`, `eventResponses` (recording `event_rsvp_received` analytics), `WAMessageStubType.REVOKE` deletions, and `editedMessage` PostgreSQL/RAM sync + WebSocket `"message_update"` broadcasts.
- **`formatPollResultText(record, meId?)`**: Formats vote tallies with percentage bars and normalized `@mentions` using `getAggregateVotesInPollMessage`.
- **`formatEventResultText(record, meId?)`**: Normalizes RSVP responses across `baileys` `process-message` (`response.response`), `WAProto` (`eventResponseMessage.response`), and stringified `eventResponse` (`GOING` / `MAYBE` / `NOT_GOING`).
- **`parsePollInput(rawText)`** & **`parseEventDateTime(rawInput, now?)`**: Deterministic parsers for Poll creation flags (`--multi` / `-m`) and Event dates (`+30m`, `+2h`, `20:00`, `besok 19:30`, `DD/MM/YYYY HH:MM`, `YYYY-MM-DD HH:MM`).
- **`resolveInteractiveTarget(ctx, kind)`** & **`executePinMessageAction(ctx, args, mode, messageStore)`**: Lookup helper for quoted/latest interactive record and shared `pinInChatMessage` sender (`PIN_FOR_ALL` with `24h` / `7d` / `30d` or `UNPIN_FOR_ALL`).
