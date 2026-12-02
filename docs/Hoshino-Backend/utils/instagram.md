---
tags: [memory, backend, utils, downloader, instagram, threads]
aliases: [InstagramDownloader, ThreadsDownloader, extractInstagramOrThreadsMedia]
updated: 2026-12-02
---

# 📸 Instagram & Threads Downloader Utility (`instagram.ts`)

**Source Code**: [Hoshino-Backend/src/utils/instagram.ts](../../../Hoshino-Backend/src/utils/instagram.ts)

> [!NOTE]
> Cookie-free media extraction and WhatsApp delivery helper for public Instagram Posts, Reels, Carousels, and Meta Threads posts, protected by SSRF & timeout guards.

---

## 🔗 Dependencies
- **External**: `btch-downloader` (`igdl`, `threads`, `aio`), `youtube-dl-exec`
- **Internal**: [[Hoshino-Backend/utils/networkGuard|networkGuard]] (`assertSafeExternalUrl`, `fetchBoundedBuffer`, `withTimeout`), [[Hoshino-Backend/utils/media|media]] (`transcodeForWhatsapp`), [[Hoshino-Backend/modules/baileys/utils/albumHelper|albumHelper]] (`sendMediaAlbumFromUrls`), [[Hoshino-Backend/utils/logger|logger]]
- **Consumers**: [[Hoshino-Backend/commands/downloaders/instagram|instagram.ts]]

---

## 📦 Exports & Functions
- **`isValidInstagramOrThreadsUrl(input: string): boolean`**: Validates URLs against `instagram.com`, `instagr.am`, `threads.net`, and `threads.com`.
- **`isThreadsUrl(input: string): boolean`**: Detects Threads domain targets cleanly.
- **`normalizeSocialUrl(raw: string): string`**: Normalizes protocol and validates host safety with `assertSafeExternalUrl`.
- **`pickYtdlpEntryUrl(node: YtdlpMediaNode)`**: Resolves playable progressive MP4/image URLs from `yt-dlp` JSON nodes, handling adaptive DASH formats where top-level `.url` is omitted.
- **`extractInstagramOrThreadsMedia(rawUrl: string): Promise<InstagramDownloadResult>`**: Multi-stage extractor (`threads()` / `igdl()` primary -> `aio()` fallback -> `youtubedl --dump-single-json -f "b[ext=mp4]/b"` fallback), deduplicating safe URLs.
- **`deliverInstagramOrThreadsMedia({ sock, jid, quoted, result })`**: Dispatches multi-slide carousels via `sendMediaAlbumFromUrls()` (up to 10 items) or transcodes single Reels/videos via `transcodeForWhatsapp()` before sending to WhatsApp.
