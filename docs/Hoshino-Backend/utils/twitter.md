---
tags: [memory, backend, utils, downloader, twitter]
aliases: [TwitterDownloader, downloadTwitterMedia, parseFxTwitterResponse, parseVxTwitterResponse]
updated: 2026-12-11
---

# 🐦 Twitter / X Downloader (`twitter.ts`)

**Source Code**: [Hoshino-Backend/src/utils/twitter.ts](../../../Hoshino-Backend/src/utils/twitter.ts)

> [!NOTE]
> Downloads single photos, multi-photo carousels, looping GIFs, videos, and mixed photo+video albums from Twitter / X (`twitter.com`, `x.com`, `fxtwitter.com`, `vxtwitter.com`, `fixupx.com`, `mobile.*`).

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/cookies|cookies.ts]], [[Hoshino-Backend/utils/logger|logger]], [[Hoshino-Backend/utils/media|media.ts]], [[Hoshino-Backend/utils/networkGuard|networkGuard.ts]], [[Hoshino-Backend/utils/ytdlp|ytdlp.ts]]
- **External**: `btch-downloader` (`aio`, `twitter`), `yt-dlp`, `node:fs/promises`, `node:os`, `node:path`
- **Consumers**: [[Hoshino-Backend/commands/downloaders/twitter|twitter command]]

---

## 📦 Exports & Interfaces

### `TwitterMediaItem`
`{ kind: "image" | "video" | "gif"; url: string }`

### `TwitterMediaResult`
`{ type: "video" | "image" | "images" | "album" | "gif"; buffer?: Buffer; mimetype?: string; images?: string[]; items?: TwitterMediaItem[]; title: string; uploader: string; duration?: string; url: string; fileName: string; sizeBytes?: number }`

---

## 🔧 Functions

### `isValidTwitterUrl(input: string): boolean` & `extractTwitterInfo(input: string)`
Validates Twitter / X / FixTweet / VxTwitter status URLs and extracts `{ username, id }`.

### `parseFxTwitterResponse(payload: unknown, fallbackUsername?: string)` & `parseVxTwitterResponse(payload: unknown, fallbackUsername?: string)`
Normalizes FixTweet (`api.fxtwitter.com`) and VxTwitter (`api.vxtwitter.com`) JSON responses into deduplicated, ordered `TwitterMediaItem[]` arrays, selecting the highest-bitrate `video/mp4` variant for videos/GIFs and upgrading `pbs.twimg.com/media/` URLs to `?format=jpg&name=large`.

### `downloadTwitterMedia(url: string): Promise<TwitterMediaResult>`
1. Queries structured tweet APIs (`api.fxtwitter.com` -> `api.vxtwitter.com`) first so multi-photo and mixed photo+video tweets resolve directly to `type: "album"` (`items[]`) or single media (`image` via `normalizeImageForWhatsapp`, `gif`/`video` via `transcodeForWhatsapp`).
2. Falls back to `yt-dlp` (with `twitter-cookie.txt` and multi-entry playlist check for carousels), then `btch-downloader` `aio()` and `twitter()`.
