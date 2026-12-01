---
tags: [memory, backend, commands, waifu, nsfw]
aliases: [nsfw command, waifunsfw command]
updated: 2026-12-01
---

# 🔞 `nsfw` (`nsfw.ts`)

**Source Code**: [Hoshino-Backend/src/commands/waifuImages/nsfw.ts](../../../../Hoshino-Backend/src/commands/waifuImages/nsfw.ts)

> [!NOTE]
> Fetches NSFW/Ecchi (`explicit`, `suggestive`, `borderline`) anime artwork from NekosAPI. Disabled by default in groups until explicitly registered by a group admin (`needAdminRegisterThisCommand: true`).

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `nsfw`, `waifunsfw`, `waifu-nsfw`
- **Category**: `waifuImages`
- **Flags**: `textOnly: true`, `needAdminRegisterThisCommand: true`
- **Usage**: `nsfw`, `nsfw anal`, `nsfw maid`, `nsfw explicit`, `nsfw suggestive`, `nsfw borderline`, `nsfw maid suggestive`, `nsfw tags`, `nsfw id 8001`

## ⚙️ Execution Logic & Guards
1. **`tags` / `tag` / `help` / `list`**: Displays valid ratings (`explicit` default, `suggestive`, `borderline`), `NSFW_TAGS`, and general tags.
2. **`id <numericId>`**: Fetches image by ID via `nekos.getImageByID(id)` and sends JPEG buffer with caption.
3. **Rating & Tag Extraction**: Rejects `"safe"` rating (redirects to `sfw`), separates rating tokens from tag tokens, resolves tag via `resolveTag()`, fetches via `getRandomWaifu({ tag, ratings: [selectedRating] })`, converts via `downloadAndConvertImage()`, and sends image.
- **Dependencies**: [[Hoshino-Backend/utils/waifu|waifu.ts]], [[Hoshino-Backend/utils/logger|logger.ts]]
