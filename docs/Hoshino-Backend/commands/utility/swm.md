---
tags: [memory, backend, commands, utility, sticker, exif]
aliases: [swm command, take, wm, steal, renamepack]
updated: 2026-12-11
---

# 🏷️ `swm` (`swm.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/swm.ts](../../../../Hoshino-Backend/src/commands/utility/swm.ts)

> [!NOTE]
> Rewrites WhatsApp sticker EXIF pack metadata (`sticker-pack-name` and `sticker-pack-publisher`) on a replied sticker while preserving embedded field-134 audio on Sound Stickers.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `swm`, `take`, `wm`, `steal`, `renamepack`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**: `swm PackName | AuthorName (replying to sticker)`, `take My Pack | Sensei (replying to sticker)`

## ⚙️ Execution Logic
1. Resolves replied sticker & optional embedded Sound Sticker metadata via [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|resolveQuotedSticker()]].
2. Parses `PackName | AuthorName` using [[Hoshino-Backend/utils/sticker|parseStickerOptions()]] and rewrites EXIF via `writeExif()`.
3. If `sticker.audioMessage` is present, downloads the embedded Ogg/Opus track via `downloadAudioBuffer()` and relays via [[Hoshino-Backend/modules/baileys/utils/soundSticker|sendSoundSticker()]] so sound playback stays intact; otherwise preserves `isAnimated` and actual `getWebpDimensions()` dimensions when sending `{ sticker: taggedSticker }`.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]], [[Hoshino-Backend/modules/baileys/utils/soundSticker|soundSticker.ts]], [[Hoshino-Backend/utils/sticker|sticker.ts]], [[Hoshino-Backend/utils/logger|logger.ts]]
