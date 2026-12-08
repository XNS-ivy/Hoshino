---
tags: [memory, backend, utils, downloader, twitter]
aliases: [TwitterDownloader, downloadTwitterMedia, isValidTwitterUrl, extractTwitterInfo]
updated: 2026-12-08
---

# 🐦 Twitter / X Media Downloader (`twitter.ts`)

**Source Code**: [Hoshino-Backend/src/utils/twitter.ts](../../../Hoshino-Backend/src/utils/twitter.ts)

> [!NOTE]
> Twitter / X downloader supporting tweet videos (`yt-dlp` with optional `cookies/twitter-cookie.txt`), looping GIFs, single photos, and multi-image albums with automatic `pbs.twimg.com` large-resolution upscaling.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/cookies|cookies]] (`withYtdlpCookies`), [[Hoshino-Backend/utils/ytdlp|ytdlp]] (`runYtdlpJson`, `runYtdlpDownload`), [[Hoshino-Backend/utils/logger|logger]], [[Hoshino-Backend/utils/media|transcodeForWhatsapp]], [[Hoshino-Backend/utils/networkGuard|networkGuard]] (`fetchBoundedBuffer`, `withTimeout`)
- **Consumers**: [[Hoshino-Backend/commands/downloaders/twitter|twitter command]]

---

## 📦 Exported Types & Aliases
- **`TwitterMediaResult`**: `{ type: "video" | "image" | "images" | "gif"; buffer?: Buffer; images?: string[]; title: string; uploader: string; duration?: string; url: string; fileName: string; sizeBytes?: number }`
- **`downloadTwitterVideo`**: Backwards-compatible alias pointing to `downloadTwitterMedia`.

---

## 🔧 Functions
- **`isValidTwitterUrl(input: string): boolean`**: Validates `twitter.com` / `x.com` status URLs.
- **`extractTwitterInfo(input: string): { username: string; id: string } | null`**: Parses tweet author handle and status ID.
- **`downloadTwitterMedia(url: string): Promise<TwitterMediaResult>`**:
  1. Primary extraction downloads video/GIF inside an isolated `fs.mkdtemp()` folder via `runYtdlpJson()` (15s) and `runYtdlpDownload()` (25s with child-process termination) and transcodes via `transcodeForWhatsapp()`.
  2. Fallback image extractor wraps `getLinkPreview()` in `withTimeout(12_000)`, rewrites `pbs.twimg.com/media/` URLs with `?format=jpg&name=large`, downloads single photo (`type: "image"`) or returns array (`type: "images"`).
  3. Throws `"This Twitter/X post is from a private account."` or `"No media (video, GIF, or photo) found..."` on failure; removes temp directory in `finally`.
