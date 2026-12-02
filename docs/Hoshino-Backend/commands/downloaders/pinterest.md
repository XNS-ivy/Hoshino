---
tags: [memory, backend, commands, downloaders, pinterest]
aliases: [pinterest command, pin command, pindl]
updated: 2026-12-02
---

# 📌 `pinterest` (`pinterest.ts`)

**Source Code**: [Hoshino-Backend/src/commands/downloaders/pinterest.ts](../../../../Hoshino-Backend/src/commands/downloaders/pinterest.ts)

> [!NOTE]
> Searches Pinterest wallpapers/fanart by keyword or downloads pin media using `btch-downloader` `pinterest()`, automatically transcoding animated GIFs into WhatsApp playback MP4s.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `pinterest`, `pin`, `pindl`
- **Category**: `downloaders`
- **Flags**: `textOnly: true` (default 60s timeout)
- **Usage**: `pin <keyword>`, `pin hoshino blue archive`, `pinterest <pinterest link>`

## ⚙️ Execution Logic & Interfaces
- Internal `PinterestItem`: `{ id, title?, description?, pin_url?, image_url }`.
- Tracks search & download stages in place via [[Hoshino-Backend/modules/baileys/utils/progressMessage|createProgressReporter()]].
- Picks a random result from the top 5 returned items for variety on repeated queries, fetches the image buffer with a desktop Chrome User-Agent, detects animated `.gif` (URL or `GIF` header magic bytes) to transcode via [[Hoshino-Backend/utils/media|transcodeForWhatsapp(imgBuf, true)]] (`gifPlayback: true`), or sends as static image.
- Catches HTTP/network failures, logs via `logger.error`, and updates the progress bubble with `progress.fail()`.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/progressMessage|progressMessage.ts]], [[Hoshino-Backend/utils/media|media.ts]], [[Hoshino-Backend/utils/logger|logger.ts]], `btch-downloader`
