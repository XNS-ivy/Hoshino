---
tags: [memory, backend, baileys, utils, index]
aliases: [Baileys Utils Overview]
updated: 2026-12-01
---

# 🛠️ Baileys Internal Helpers Overview (`utils/`)

> [!NOTE]
> Summary hub bridging the individual per-file Baileys helper notes under [[Hoshino-Backend/modules/baileys/utils/README|Baileys Utils MOC]].
> Source directory: [Hoshino-Backend/src/modules/baileys/utils](../../../../Hoshino-Backend/src/modules/baileys/utils)

## 📑 Dedicated Utility Notes
- [[Hoshino-Backend/modules/baileys/utils/groupHelper|groupHelper.ts]] — Metadata cache, `extractTargetJidsFromContext()`, `resolveGroupTarget()`, `updateParticipantWithFallback()`, `parseToggleFlag()`, `executeJoinRequestDecision()`.
- [[Hoshino-Backend/modules/baileys/utils/groupModeration|groupModeration.ts]] — `extractMessageText()`, `containsExternalLink()`, `handleGroupModeration()` (Anti-Link & Anti-ViewOnce).
- [[Hoshino-Backend/modules/baileys/utils/messageParser|messageParser.ts]] — `parseIncomingMessage()`, `extractQuotedContext()`, `parseOutgoingContent()`.
- [[Hoshino-Backend/modules/baileys/utils/soundSticker|soundSticker.ts]] — `installSoundStickerCodec()`, `buildSoundStickerWrapper()`, `readSoundSticker()`, `sendSoundSticker()`.
- [[Hoshino-Backend/modules/baileys/utils/viewOnceHelper|viewOnceHelper.ts]] — `unwrapViewOnceContainer()`, `revealViewOnceMedia()`.
- [[Hoshino-Backend/modules/baileys/utils/waVersion|waVersion.ts]] — `resolveWaWebVersion()`, `persistVerifiedWaVersion()`, `invalidateWaVersionCache()`.
