---
tags: [memory, backend, commands, downloaders, youtube]
aliases: [youtube command, yt command, play command, ytmp3, ytmp4, ytdl]
updated: 2026-12-08
---

# ▶️ `youtube` (`youtube.ts`)

**Source Code**: [Hoshino-Backend/src/commands/downloaders/youtube.ts](../../../../Hoshino-Backend/src/commands/downloaders/youtube.ts)

> [!NOTE]
> Searches or downloads YouTube videos (MP4) and audio tracks (MP3) via [[Hoshino-Backend/utils/youtube|youtube.ts]].

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `youtube`, `yt`, `ytdl`, `ytmp4`, `ytmp3`, `play`
- **Category**: `downloaders`
- **Flags**: `textOnly: true`, `executionTimeout: 90000`
- **Usage**: `yt <youtube-link>`, `ytmp4 <youtube-link>`, `ytmp3 <youtube-link>`, `play <song title / video>`, `yt <song title / video>`

## ⚙️ Execution Logic & Flags
1. Selects `"audio"` for triggers `ytmp3` / `play` or flags `--mp3`, `-a`, `mp3`, `audio`; selects `"video"` for `ytmp4` or flags `--mp4`, `-v`, `mp4`, `video`.
2. Creates an editable progress status message via [[Hoshino-Backend/modules/baileys/utils/progressMessage|createProgressReporter()]] and calls `downloadYoutubeMedia(query, type)` (supports direct YouTube URLs and free-text searches via `ytsearch1:`).
3. Sends `video` (switching to `document` above 60 MB) or `audio/mpeg` (`ptt: false`) and edits the progress message in place via `complete()` / `fail()`.
4. Explicitly surfaces duration-limit (>20m) and unavailable/age-restricted errors.
- **Dependencies**: [[Hoshino-Backend/utils/youtube|youtube.ts]], [[Hoshino-Backend/modules/baileys/utils/progressMessage|progressMessage.ts]], [[Hoshino-Backend/utils/logger|logger.ts]]
