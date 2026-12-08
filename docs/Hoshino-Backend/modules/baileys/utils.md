---
tags: [memory, backend, baileys, utils, index]
aliases: [Baileys Utils Overview]
updated: 2026-12-09
---

# 🛠️ Baileys Internal Helpers Overview (`utils/`)

> [!NOTE]
> Summary hub bridging the individual per-file Baileys helper notes under [[Hoshino-Backend/modules/baileys/utils/README|Baileys Utils MOC]].
> Source directory: [Hoshino-Backend/src/modules/baileys/utils](../../../../Hoshino-Backend/src/modules/baileys/utils)

## 📑 Dedicated Utility Notes
- [[Hoshino-Backend/modules/baileys/utils/albumHelper|albumHelper.ts]] — `sendMediaAlbum()`, `sendMediaAlbumFromUrls()` for grouped native media carousels with sequential fallback.
- [[Hoshino-Backend/modules/baileys/utils/baileysLogger|baileysLogger.ts]] — `createBaileysLogger()`, `forwardBaileysPinoRecord()` forwarding Baileys Pino warnings/errors (Signal/sync/decrypt diagnostics) to Hoshino logger & Crashlytics.
- [[Hoshino-Backend/modules/baileys/utils/chatConsoleHelper|chatConsoleHelper.ts]] — Web Console outgoing media/poll/sticker/PTT builders, `parseDataUrlOrBase64()`, strict `LastMessageList` builder, and mute helpers.
- [[Hoshino-Backend/modules/baileys/utils/groupHelper|groupHelper.ts]] — Metadata cache, `extractTargetJidsFromContext()`, `resolveGroupTarget()`, `updateParticipantWithFallback()`, `parseToggleFlag()`, `executeJoinRequestDecision()`.
- [[Hoshino-Backend/modules/baileys/utils/groupModeration|groupModeration.ts]] — `extractMessageText()`, `containsExternalLink()`, `handleGroupModeration()` (Anti-Link & Anti-ViewOnce).
- [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|interactiveMessages.ts]] — `extractInteractiveMeta()`, `cacheAndPersistInteractiveMessage()`, `resolveStoredProtoMessage()`, `handleIncomingPollVote()`, `handleMessagesUpdateEvents()`, `formatPollResultText()`, `formatEventResultText()`, `parsePollInput()`, `parseEventDateTime()`, `resolveInteractiveTarget()`, `executePinMessageAction()`.
- [[Hoshino-Backend/modules/baileys/utils/messageParser|messageParser.ts]] — `parseIncomingMessage()`, `extractQuotedContext()`, `parseOutgoingContent()` (supports polls, events, albums, pins, edits).
- [[Hoshino-Backend/modules/baileys/utils/offlineBatchDrain|offlineBatchDrain.ts]] — `attachOfflineBatchDrainer()` draining `>100` WhatsApp offline stanzas across sequential `offline_batch` requests until `CB:ib,,offline` arrives.
- [[Hoshino-Backend/modules/baileys/utils/progressMessage|progressMessage.ts]] — `createProgressReporter()` for in-place `{ text, edit }` progress bubbles.
- [[Hoshino-Backend/modules/baileys/utils/socketAutomations|socketAutomations.ts]] — `handleIncomingCalls()`, `handleIncomingStatusBroadcast()`, `maybeAutoReadMessage()`, `withCommandPresence()`, `syncWhatsAppBlockStatus()`, `executePrivacyOrAutomationUpdate()`, `publishWhatsAppStory()`.
- [[Hoshino-Backend/modules/baileys/utils/soundSticker|soundSticker.ts]] — `installSoundStickerCodec()`, `buildSoundStickerWrapper()`, `readSoundSticker()`, `sendSoundSticker()`.
- [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]] — `resolveQuotedSticker()`, `resolveSourceMedia()`, `normalizeLookupPhone()`, `resolveLookupTargetJid()`, `parseNewsletterTarget()`, `formatNewsletterSummary()`, `formatUserBioSummary()`.
- [[Hoshino-Backend/modules/baileys/utils/viewOnceHelper|viewOnceHelper.ts]] — `unwrapViewOnceContainer()`, `revealViewOnceMedia()`.
- [[Hoshino-Backend/modules/baileys/utils/waVersion|waVersion.ts]] — `resolveWaWebVersion()`, `persistVerifiedWaVersion()`, `invalidateWaVersionCache()`.
