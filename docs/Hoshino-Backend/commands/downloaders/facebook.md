---
tags: [memory, backend, commands, downloaders, facebook]
aliases: [facebook command, fb command, fbdl]
updated: 2026-12-11
---

# 📘 `facebook` (`facebook.ts`)

**Source Code**: [Hoshino-Backend/src/commands/downloaders/facebook.ts](../../../../Hoshino-Backend/src/commands/downloaders/facebook.ts)

> [!NOTE]
> Downloads public Facebook videos, Reels, single photos, and multi-photo albums via [[Hoshino-Backend/utils/facebook|facebook.ts]].

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `facebook`, `fb`, `fbdl`, `fbdown`
- **Category**: `downloaders`
- **Flags**: `textOnly: true`, `executionTimeout: 90000`
- **Usage**: `fb <facebook link>`, `facebook <facebook link>`, `fbdl <facebook link>`

## ⚙️ Execution Logic & Error Handling
1. Displays usage guide when no URL argument is supplied; validates with `isValidFacebookUrl()`.
2. Sends an editable processing notice via [[Hoshino-Backend/modules/baileys/utils/progressMessage|createProgressReporter()]], calls `downloadFacebookMedia(targetUrl)`, and formats caption with uploader, content snippet, duration, and source URL.
3. Sends single `image` (with resolved `mimetype`), grouped native album carousel (`sendMediaAlbumFromUrls()`, up to 10 photos, failing progress via `progress.fail()` if `sentCount === 0`), `video` (`MP4`), or switches to `document` attachment when `(result.sizeBytes || 0) > 60 * 1024 * 1024` (60 MB), updating status in place via `progress.complete()` / `progress.fail()`.
4. Maps `Private`/`login` errors to privacy notice and `not found`/`does not exist` to missing media error.
- **Dependencies**: [[Hoshino-Backend/utils/facebook|facebook.ts]], [[Hoshino-Backend/modules/baileys/utils/albumHelper|albumHelper.ts]], [[Hoshino-Backend/modules/baileys/utils/progressMessage|progressMessage.ts]], [[Hoshino-Backend/utils/logger|logger.ts]]
