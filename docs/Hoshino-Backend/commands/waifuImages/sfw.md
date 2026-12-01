---
tags: [memory, backend, commands, waifu, sfw]
aliases: [sfw command, waifu command]
updated: 2026-12-01
---

# 🌸 `sfw` (`sfw.ts`)

**Source Code**: [Hoshino-Backend/src/commands/waifuImages/sfw.ts](../../../../Hoshino-Backend/src/commands/waifuImages/sfw.ts)

> [!NOTE]
> Fetches Safe-For-Work (`safe` rating) anime waifu artwork from NekosAPI with optional tag filtering and image ID lookup.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `sfw`, `waifuimages`, `waifusfw`, `waifu`, `waifupict`
- **Category**: `waifuImages`
- **Flags**: `textOnly: true`
- **Usage**: `sfw`, `sfw catgirl`, `sfw maid`, `sfw tags`, `sfw id 8001`, `waifu`

## ⚙️ Execution Logic & Guards
1. **`tags` / `tag` / `help` / `list`**: Prints all `SFW_TAGS`.
2. **NSFW Redirection**: Redirects `nsfw`, `borderline`, `suggestive`, and `explicit` arguments (or tags in `NSFW_TAGS`) to the `nsfw` command.
3. **`id <numericId>`**: Calls `nekos.getImageByID(id)`, verifies `img.rating === "safe"`, downloads & converts via `downloadAndConvertImage()`, and replies with `buildWaifuCaption()`.
4. **Random Image**: Resolves optional tag via `resolveTag()`, calls `getRandomWaifu({ tag, ratings: ["safe"] })`, converts buffer, and sends image with caption. Catches and logs API/download errors via `logger.error`.
- **Dependencies**: [[Hoshino-Backend/utils/waifu|waifu.ts]], [[Hoshino-Backend/utils/logger|logger.ts]]
