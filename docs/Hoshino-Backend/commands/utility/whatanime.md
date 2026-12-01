---
tags: [memory, backend, commands, utility, whatanime, tracemoe]
aliases: [whatanime command, sauce command, traceanime, animename]
updated: 2026-12-01
---

# 🔍 `whatanime` (`whatanime.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/whatanime.ts](../../../../Hoshino-Backend/src/commands/utility/whatanime.ts)

> [!NOTE]
> Identifies anime series title, episode number, timestamp, and MyAnimeList link from an attached or replied screenshot/sticker using the Trace.moe API (`https://api.trace.moe/search?anilistInfo&cutBorders`).

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `whatanime`, `sauce`, `traceanime`, `animename`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**: `sauce (replying to anime image/sticker)`, `whatanime (replying to anime image/sticker)`

## ⚙️ Execution Logic & Helpers
- **Internal Interface `TraceMoeResult`** & **`formatSeconds(sec)`** (`MM:SS`).
- Reads media buffer from `ctx.getMediaBuffer()` or `quoted.getMediaBuffer()`.
- Resizes buffer (`width: 640`, `jpeg({ quality: 85 })`) via `sharp`, POSTs binary JPEG to `https://api.trace.moe/search?anilistInfo&cutBorders`, formats similarity percentage, Romaji/Native titles, episode, timestamp, R18 flag, and MAL link, and sends with Trace.moe preview frame image (falling back to text caption if preview fetch fails).
- **Dependencies**: [[Hoshino-Backend/utils/logger|logger.ts]], `sharp`
