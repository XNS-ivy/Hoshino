---
tags: [memory, backend, utils, downloader, facebook]
aliases: [FacebookDownloader, downloadFacebookMedia, isValidFacebookUrl]
updated: 2026-12-08
---

# 📘 Facebook Media Downloader (`facebook.ts`)

**Source Code**: [Hoshino-Backend/src/utils/facebook.ts](../../../Hoshino-Backend/src/utils/facebook.ts)

> [!NOTE]
> Facebook video, Reel, and photo downloader using a 3-step fallback chain (`yt-dlp` with optional `cookies/facebook-cookie.txt` -> `btch-downloader` `fbdown` -> `link-preview-js`).

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/cookies|cookies]] (`withYtdlpCookies`), [[Hoshino-Backend/utils/ytdlp|ytdlp]] (`runYtdlpJson`, `runYtdlpDownload`), [[Hoshino-Backend/utils/media|transcodeForWhatsapp]], [[Hoshino-Backend/utils/networkGuard|networkGuard]] (`fetchBoundedBuffer`, `withTimeout`)
- **Consumers**: [[Hoshino-Backend/commands/downloaders/facebook|facebook command]]

---

## 📦 Exported Types & Aliases
- **`FacebookMediaResult`**: `{ type: "video" | "image" | "images"; buffer?: Buffer; images?: string[]; title: string; uploader: string; duration?: string; url: string; fileName: string; sizeBytes?: number }`
- **`downloadFacebookVideo`**: Backwards-compatible alias for `downloadFacebookMedia`.

---

## 🔧 Functions

### `isValidFacebookUrl(input: string): boolean`
Validates Facebook post/reel/watch/share/fb.watch URL formats.

### `downloadFacebookMedia(url: string): Promise<FacebookMediaResult>`
1. **Attempt 1 (`yt-dlp`)**: Fetches JSON metadata via `runYtdlpJson()` (15s), downloads `<=720p` AVC/MP4A stream into an isolated `fs.mkdtemp()` directory via `runYtdlpDownload()` (25s with child-process termination), and transcodes via `transcodeForWhatsapp(downloaded.buffer, false)`.
2. **Attempt 2 (`fbdown`)**: Fetches `fbRes.HD || fbRes.Normal_video`, downloads stream, and transcodes for WhatsApp.
3. **Attempt 3 (Photo Fallback)**: Uses `withTimeout(getLinkPreview(), 10_000)` to fetch preview image buffer (`type: "image"`).
- **Error Handling & Cleanup**: Always deletes temp directory in `finally`; rethrows `primaryError` if all attempts fail.
