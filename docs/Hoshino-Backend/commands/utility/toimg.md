---
tags: [memory, backend, commands, utility, toimg]
aliases: [toimg command, topng, stickertoimg]
updated: 2026-12-02
---

# 🖼️ `toimg` (`toimg.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/toimg.ts](../../../../Hoshino-Backend/src/commands/utility/toimg.ts)

> [!NOTE]
> Converts a replied WhatsApp WebP sticker into a standard PNG image buffer via `sharp` (video/animated export moved cleanly to [[Hoshino-Backend/commands/utility/tovideo|tovideo.ts]]).

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `toimg`, `topng`, `stickertoimg`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**: `toimg (replying to sticker)`, `topng (replying to sticker)`

## ⚙️ Execution Logic
1. Resolves replied sticker buffer via [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|resolveQuotedSticker()]].
2. Creates an editable progress bubble via [[Hoshino-Backend/modules/baileys/utils/progressMessage|createProgressReporter()]], converts via `sharp(sticker.buffer).png().toBuffer()`, and sends `{ image: pngBuffer, mimetype: "image/png" }`.
3. Logs & updates progress bubble on unsupported format errors cleanly.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]], [[Hoshino-Backend/modules/baileys/utils/progressMessage|progressMessage.ts]], [[Hoshino-Backend/utils/logger|logger.ts]], `sharp`
