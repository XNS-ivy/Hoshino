---
tags: [memory, backend, commands, utility, sticker, video]
aliases: [tovideo command, tomp4, togif]
updated: 2026-12-08
---

# 🎞️ `tovideo` (`tovideo.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/tovideo.ts](../../../../Hoshino-Backend/src/commands/utility/tovideo.ts)

> [!NOTE]
> Converts a replied animated WhatsApp WebP sticker OR Sound Sticker into an H.264 MP4 video / looping GIF, muxing embedded Sound Sticker field-134 audio back into an audible MP4 video when present.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `tovideo`, `tomp4`, `togif`
- **Category**: `utility`
- **Flags**: `textOnly: true`, `executionTimeout: 90000`
- **Usage**: `tovideo (replying to animated or sound sticker)`, `tomp4 (replying to animated or sound sticker)`, `togif (replying to animated sticker)`

## ⚙️ Execution Logic
1. Resolves replied sticker + any embedded audio track via [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|resolveQuotedSticker()]].
2. Uses [[Hoshino-Backend/modules/baileys/utils/progressMessage|createProgressReporter()]] and calls [[Hoshino-Backend/utils/media|convertStickerWebpToMp4()]].
3. If static without audio, exports PNG notice cleanly; otherwise relays MP4 (`gifPlayback: true` for silent animations / `.togif`, or full audible MP4 when Sound Sticker audio was muxed).
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]], [[Hoshino-Backend/modules/baileys/utils/progressMessage|progressMessage.ts]], [[Hoshino-Backend/utils/media|media.ts]], [[Hoshino-Backend/utils/logger|logger.ts]]
