---
tags: [memory, backend, commands, utility, toimg]
aliases: [toimg command, tovideo, tomp4, togif]
updated: 2026-12-01
---

# 🖼️ `toimg` (`toimg.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/toimg.ts](../../../../Hoshino-Backend/src/commands/utility/toimg.ts)

> [!NOTE]
> Converts a replied WhatsApp WebP sticker into a standard PNG image buffer via `sharp`.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `toimg`, `tovideo`, `tomp4`, `togif`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**: `toimg (replying to sticker)`, `tovideo (replying to sticker)`

## ⚙️ Execution Logic
1. Requires `ctx.getQuotedMessage()` containing a `stickerMessage` (direct or nested).
2. Downloads buffer via `quoted.getMediaBuffer()`, converts via `sharp(stickerBuffer).png().toBuffer()`, and sends `{ image: pngBuffer, mimetype: "image/png" }`.
3. Logs & reports unsupported sticker format errors cleanly.
- **Dependencies**: [[Hoshino-Backend/utils/logger|logger.ts]], `sharp`
