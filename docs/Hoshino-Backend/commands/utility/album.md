---
tags: [memory, backend, commands, utility, album, media]
aliases: [album command, carousel command]
updated: 2026-12-02
---

# 🖼️ `album` (`album.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/album.ts](../../../../Hoshino-Backend/src/commands/utility/album.ts)

> [!NOTE]
> Downloads `2–10` direct image/video URLs concurrently and sends them as a grouped native WhatsApp media album carousel, updating progress status in place.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `album`, `carousel`
- **Category**: `utility`
- **Flags**: `textOnly: true`, `executionTimeout: 60000`
- **Usage**:
  - `album https://.../1.jpg https://.../2.jpg`
  - `album https://.../1.jpg https://.../2.mp4 | My album caption`

## ⚙️ Execution Logic
1. Splits optional `| caption` suffix and extracts up to 10 valid `http(s)://` URLs (`>= 2` required), inferring video vs image kind from extensions and HTTP `content-type`.
2. Creates an editable progress indicator via [[Hoshino-Backend/modules/baileys/utils/progressMessage|createProgressReporter()]].
3. Dispatches concurrent downloads & grouped native album carousel via [[Hoshino-Backend/modules/baileys/utils/albumHelper|sendMediaAlbumFromUrls()]].
4. Updates progress status in place with the count of delivered items (or `fail()` if zero media items succeeded).
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/albumHelper|albumHelper.ts]], [[Hoshino-Backend/modules/baileys/utils/progressMessage|progressMessage.ts]]
