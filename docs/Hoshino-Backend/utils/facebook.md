---
tags: [memory, backend, utils, downloader, facebook]
aliases: [FacebookDownloader, downloadFacebookMedia, isValidFacebookUrl]
updated: 2026-12-04
---

# 📘 Facebook Media Downloader (`facebook.ts`)

**Source Code**: [Hoshino-Backend/src/utils/facebook.ts](../../../Hoshino-Backend/src/utils/facebook.ts)

> [!NOTE]
> Facebook video, Reel, and photo downloader using a 3-step fallback chain (`yt-dlp` with optional `cookies/facebook-cookie.txt` -> `btch-downloader` `fbdown` -> `link-preview-js`).

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/cookies|cookies]] (`withYtdlpCookies`), [[Hoshino-Backend/utils/media|transcodeForWhatsapp]]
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
1. **Attempt 1 (`yt-dlp`)**: Fetches JSON metadata (`title`, `uploader`, `duration_string`), downloads `<=720p` AVC/MP4A stream to temp file, and transcodes via `transcodeForWhatsapp(rawBuffer, false)`.
2. **Attempt 2 (`fbdown`)**: Fetches `fbRes.HD || fbRes.Normal_video`, downloads stream, and transcodes for WhatsApp.
3. **Attempt 3 (Photo Fallback)**: Uses `getLinkPreview()` to fetch preview image buffer (`type: "image"`).
- **Error Handling & Cleanup**: Always cleans temp output file in `finally`; rethrows `primaryError` if all attempts fail.
