---
tags: [memory, backend, commands, utility, sticker, audio]
aliases: [soundsticker command, ssticker, stikersuara, stickeraudio]
updated: 2026-12-11
---

# 🔊 `soundsticker` (`soundsticker.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/soundsticker.ts](../../../../Hoshino-Backend/src/commands/utility/soundsticker.ts)

> [!NOTE]
> Converts direct or replied audio-bearing videos (or `video/*` documents) into native WhatsApp Sound Stickers (`Message` field `134`) combining a 512x512 animated WebP sticker with mono 48kHz Ogg/Opus audio.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `soundsticker`, `ssticker`, `ss`, `stikersuara`, `stickeraudio`
- **Category**: `utility`
- **Flags**: `allowedMediaTypes: ["video", "document", "text"]`, `executionTimeout: 120000`
- **Usage**: `soundsticker (send/reply video with audio)`, `soundsticker crop`, `soundsticker fps15 10s`, `soundsticker PackName | AuthorName`

## ⚙️ Execution Logic
1. Resolves target video via `resolveVideoTarget(ctx)` from direct `video`, direct `video/*` `document`, or `ctx.getQuotedMessage()` (`videoMessage` / `video/*` `documentMessage`).
2. Downloads media via Baileys `downloadMediaMessage(..., { reuploadRequest: ctx.sock.updateMediaMessage })`, tracking progress in place via [[Hoshino-Backend/modules/baileys/utils/progressMessage|createProgressReporter()]].
3. Parses sticker flags via `parseStickerOptions(args)`, calls [[Hoshino-Backend/utils/sticker|makeSoundSticker()]] (`<= 950 KB` WebP + `<= 1 MB` audio, max `30s`), and logs encoded WebP/audio KB, duration, and `isAnimated`.
4. Handles `SoundStickerConversionError` (`NO_AUDIO_TRACK` prompts the user to use `.sticker` for silent stickers; `NO_VIDEO_TRACK` / `AUDIO_TOO_LARGE` / `AUDIO_EXTRACT_FAILED` return descriptive error replies).
5. Relays the dual-uploaded Sound Sticker via [[Hoshino-Backend/modules/baileys/utils/soundSticker|sendSoundSticker()]] as a quoted reply.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/progressMessage|progressMessage.ts]], [[Hoshino-Backend/utils/sticker|sticker.ts]], [[Hoshino-Backend/modules/baileys/utils/soundSticker|soundSticker.ts]], [[Hoshino-Backend/utils/logger|logger.ts]], `baileys`
