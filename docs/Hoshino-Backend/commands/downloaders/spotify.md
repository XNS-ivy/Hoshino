---
tags: [memory, backend, commands, downloaders, spotify]
aliases: [spotify command, sp command, spdl]
updated: 2026-12-02
---

# 🎵 `spotify` (`spotify.ts`)

**Source Code**: [Hoshino-Backend/src/commands/downloaders/spotify.ts](../../../../Hoshino-Backend/src/commands/downloaders/spotify.ts)

> [!NOTE]
> Downloads Spotify track links as `audio/mpeg` (MP3) files using `btch-downloader` `spotify()`.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `spotify`, `sp`, `spdl`
- **Category**: `downloaders`
- **Flags**: `textOnly: true` (default 60s timeout)
- **Usage**: `spotify <spotify link>`, `sp <spotify link>`, `spdl <spotify link>`

## ⚙️ Internal Helpers & Execution Logic
- **`SPOTIFY_REGEX`**: Matches `open.spotify.com/track/<id>` and `spotify.link/<id>`.
- **`sanitizeFileName(name)`** / **`formatDuration(seconds?)`**: Strips invalid filename characters (cap 80 chars) and formats `MM:SS`.
- Tracks processing status in place via [[Hoshino-Backend/modules/baileys/utils/progressMessage|createProgressReporter()]], fetches track stream URL via `spotify(targetUrl)`, downloads MP3 bytes into `Buffer`, sends `{ audio: audioBuf, mimetype: "audio/mpeg", ptt: false, fileName }`, and edits the status message to display the track title/duration/source caption (`progress.complete(caption)`).
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/progressMessage|progressMessage.ts]], [[Hoshino-Backend/utils/logger|logger.ts]], `btch-downloader`
