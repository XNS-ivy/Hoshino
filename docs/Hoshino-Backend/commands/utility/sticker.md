---
tags: [memory, backend, commands, utility, sticker]
aliases: [sticker command, stiker command, s, stc]
updated: 2026-12-11
---

# 🧩 `sticker` (`sticker.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/sticker.ts](../../../../Hoshino-Backend/src/commands/utility/sticker.ts)

> [!NOTE]
> Converts direct or replied images, videos, GIFs, or video/GIF documents into static or animated 512x512 WebP WhatsApp stickers with custom compression flags and EXIF metadata.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `sticker`, `s`, `stiker`, `stc`
- **Category**: `utility`
- **Flags**: `allowedMediaTypes: ["image", "video", "document", "text"]`, `executionTimeout: 120000`
- **Usage**: `sticker`, `sticker crop`, `sticker crop hq`, `sticker cover`, `sticker fps15 15s`, `sticker PackName | AuthorName`

## ⚙️ Execution Logic
1. Detects media on current message (`image`, `video`, `document`) or `ctx.getQuotedMessage()` (`rawQuoted`), setting `isAnimated = true` for `video/*` or `image/gif`.
2. Downloads decrypted media via Baileys `downloadMediaMessage(..., { reuploadRequest: ctx.sock.updateMediaMessage })`.
3. Parses sticker flags via `parseStickerOptions(args)` (supporting `1s..30s`), calls [[Hoshino-Backend/utils/sticker|makeAnimatedSticker()]] (`<= 950 KB`, max `30s`) or `makeSticker()`, verifies animated WebP output via `isAnimatedWebpBuffer()`, resolves actual dimensions via `getWebpDimensions()`, logs output KB/dimensions/`isAnimated`, and sends `{ sticker: stickerBuffer, ...(isAnimatedOutput ? { isAnimated: true } : {}), width, height }` as quoted reply.
- **Dependencies**: [[Hoshino-Backend/utils/sticker|sticker.ts]], `baileys`
