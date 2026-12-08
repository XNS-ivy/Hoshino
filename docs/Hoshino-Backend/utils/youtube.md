---
tags: [memory, backend, utils, downloader, youtube]
aliases: [YoutubeDownloader, fetchYoutubeMetadata, downloadYoutubeMedia, isValidYoutubeUrl]
updated: 2026-12-08
---

# ▶️ YouTube Video & Audio Downloader (`youtube.ts`)

**Source Code**: [Hoshino-Backend/src/utils/youtube.ts](../../../Hoshino-Backend/src/utils/youtube.ts)

> [!NOTE]
> YouTube metadata lookup, search (`ytsearch1:`), and MP4/MP3 downloader powered by `yt-dlp` (with optional `cookies/youtube-cookie.txt` via `withYtdlpCookies`) + `transcodeForWhatsapp`, guarded by a 20-minute duration cap.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/cookies|cookies]] (`withYtdlpCookies`), [[Hoshino-Backend/utils/ytdlp|ytdlp]] (`runYtdlpJson`, `runYtdlpDownload`), [[Hoshino-Backend/utils/media|media]] (`transcodeForWhatsapp`, `convertToMp3`)
- **Consumers**: [[Hoshino-Backend/commands/downloaders/youtube|youtube command]]

---

## 📦 Exported Interfaces
- **`YoutubeMetadata`**: `{ id: string; title: string; url: string; duration: string; durationSeconds: number; uploader: string; thumbnail?: string; views?: number; description?: string }`
- **`YoutubeDownloadResult`**: `{ buffer: Buffer; meta: YoutubeMetadata; mimetype: string; fileName: string; sizeBytes: number }`

---

## 🔧 Functions
- **`isValidYoutubeUrl(input: string): boolean`**, **`extractYoutubeId(input: string): string | null`**, & **`buildYoutubeSearchTarget(queryOrUrl: string): string`** (idempotent `ytsearch1:` wrapper that avoids double-prefixing)
- **`formatViews(views?: number): string`** & **`formatDuration(seconds?: number): string`** & **`sanitizeFileName(name: string): string`**
- **`fetchYoutubeMetadata(queryOrUrl: string): Promise<YoutubeMetadata | null>`**: Extracts metadata (`id`, `title`, `url`, `duration`, `durationSeconds`, `uploader`, `thumbnail`, `views`, `description`), enabling `noPlaylist: true` only for direct YouTube URLs (never `ytsearch1:`) and returning `null` if no valid HTTP video URL is resolved.
- **`downloadYoutubeMedia(queryOrUrl: string, type: "video" | "audio"): Promise<YoutubeDownloadResult>`**:
  1. Converts non-URL queries to `ytsearch1:${clean}` and calls `fetchYoutubeMetadata()`.
  2. Throws `"Video duration too long (...). Maximum allowed is 20 minutes."` if `durationSeconds > 1200`.
  3. Downloads `<=720p` MP4 video (passed through `transcodeForWhatsapp`) or `mp3` extracted audio into an isolated `fs.mkdtemp()` directory via `runYtdlpDownload()` (`media.%(ext)s`, 35s process-kill timeout, `convertToMp3()` fallback if `yt-dlp` emits non-MP3 audio).
  4. Always deletes the isolated temp directory asynchronously in `finally`.
