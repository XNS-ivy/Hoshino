---
tags: [memory, backend, commands, downloaders, tiktok]
aliases: [tiktok command, tt command, ttdl, ttmp3, ttaudio, ttvideo]
updated: 2026-12-01
---

# 🎵 `tiktok` (`tiktok.ts`)

**Source Code**: [Hoshino-Backend/src/commands/downloaders/tiktok.ts](../../../../Hoshino-Backend/src/commands/downloaders/tiktok.ts)

> [!NOTE]
> Downloads TikTok no-watermark videos, extracted MP3 audio, or photo carousels via [[Hoshino-Backend/utils/tiktok|tiktok.ts]].

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `tiktok`, `tt`, `ttdl`, `ttmp3`, `ttaudio`, `ttvideo`
- **Category**: `downloaders`
- **Flags**: `textOnly: true` (default 60s timeout)
- **Usage**: `tt <tiktok-link>`, `tiktok <tiktok-link>`, `ttmp3 <tiktok-link>`, `ttdl <tiktok-link>`

## ⚙️ Execution Logic & Flags
1. **Mode Resolution**: Defaults `"video"`; sets `"audio"` if trigger is `ttmp3`/`ttaudio` or flags `--mp3`, `-a`, `mp3`, `audio` appear (`--mp4`, `-v`, `mp4`, `video` force `"video"`).
2. Validates link with `isValidTikTokUrl()`, downloads via `downloadTikTokMedia(targetUrl, mode)`, formats stats via `formatTikTokCount()`, and sends `video` (switching to `document` above 60 MB), `audio`, or up to 10 carousel `images`.
3. Reports private/deleted errors explicitly.
- **Dependencies**: [[Hoshino-Backend/utils/tiktok|tiktok.ts]], [[Hoshino-Backend/utils/logger|logger.ts]]
