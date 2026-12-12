---
tags: [memory, backend, commands, downloaders, twitter]
aliases: [twitter command, tw command, twdl, xdl]
updated: 2026-12-11
---

# 🐦 `twitter` (`twitter.ts`)

**Source Code**: [Hoshino-Backend/src/commands/downloaders/twitter.ts](../../../../Hoshino-Backend/src/commands/downloaders/twitter.ts)

> [!NOTE]
> Downloads videos, looping GIFs, single photos, and multi-image tweet albums from Twitter / X via [[Hoshino-Backend/utils/twitter|twitter.ts]].

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `twitter`, `tw`, `twdl`, `x`, `xdl`
- **Category**: `downloaders`
- **Flags**: `textOnly: true`, `executionTimeout: 90000`
- **Usage**: `tw <twitter/x link>`, `x <twitter/x link>`, `twdl <twitter/x link>`

## ⚙️ Execution Logic
1. Creates an editable progress bubble via [[Hoshino-Backend/modules/baileys/utils/progressMessage|createProgressReporter()]], validates URL via `isValidTwitterUrl()`, and calls `downloadTwitterMedia(targetUrl)`.
2. Dispatches single `image` (with resolved `mimetype`), grouped native album carousels for both mixed-media `type === "album"` (`result.items`, preserving `kind: "gif"` -> `gifPlayback: true` on multi-GIF albums) and `type === "images"` (`sendMediaAlbumFromUrls()`, up to 10 slides, calling `progress.fail()` when `sentCount === 0`), looping `gif` (`gifPlayback: true`), or `video` (`document` fallback if `> 60 MB`), updating status via `progress.complete()`.
3. Detects private/protected account failures and updates progress via `progress.fail()`.
- **Dependencies**: [[Hoshino-Backend/utils/twitter|twitter.ts]], [[Hoshino-Backend/modules/baileys/utils/albumHelper|albumHelper.ts]], [[Hoshino-Backend/modules/baileys/utils/progressMessage|progressMessage.ts]], [[Hoshino-Backend/utils/logger|logger.ts]]
