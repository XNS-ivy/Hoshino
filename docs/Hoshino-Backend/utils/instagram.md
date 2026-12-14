---
tags: [memory, backend, utils, downloader, instagram, threads]
aliases: [InstagramThreadsDownloader, extractInstagramOrThreadsMedia, deliverInstagramOrThreadsMedia]
updated: 2026-12-14
---

# 📸 Instagram & Threads Downloader (`instagram.ts`)

**Source Code**: [Hoshino-Backend/src/utils/instagram.ts](../../../Hoshino-Backend/src/utils/instagram.ts)

> [!NOTE]
> Validates and downloads single images, videos, Reels, and multi-slide mixed carousels from Instagram and Threads (`threads.net` / `threads.com`), using binary buffer sniffing, JPEG image normalization, H.264 MP4 transcoding, and native album carousel delivery.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/modules/baileys/utils/albumHelper|albumHelper.ts]], [[Hoshino-Backend/utils/cookies|cookies.ts]], [[Hoshino-Backend/utils/logger|logger]], [[Hoshino-Backend/utils/media|media.ts]], [[Hoshino-Backend/utils/networkGuard|networkGuard.ts]], [[Hoshino-Backend/utils/ytdlp|ytdlp.ts]]
- **External**: `btch-downloader` (`igdl`, `aio`), `yt-dlp`, `baileys` (`WASocket`, `WAMessage`)
- **Consumers**: [[Hoshino-Backend/commands/downloaders/instagram|instagram command]]

---

## 📦 Exports & Functions

### `isValidInstagramOrThreadsUrl(input: string): boolean` & `isThreadsUrl(input: string): boolean`
Validates external URLs against allowlisted Instagram (`/p/`, `/reel/`, `/reels/`, `/tv/`, `/stories/`, `/share/p|reel/`, `/<user>/p|reel/`) and Threads (`threads.net` / `threads.com`) domains using `assertSafeExternalUrl()` SSRF guards.

### `inferMediaKindFromUrl(rawUrl: string): "video" | "image" | "unknown"` & `pickYtdlpEntryUrl(entry: YtdlpEntry)`
Decodes CDN hints (`scontent` vs `.mp4` tokens) and prefers progressive combined A/V `mp4` streams over video-only DASH formats, with image/thumbnail fallback (`pickYtdlpEntryOrImage`) when a `yt-dlp` carousel entry lacks video formats.

### `extractInstagramOrThreadsMedia(rawUrl: string, deps?: InstagramExtractorDeps): Promise<InstagramDownloadResult>`
Normalizes URLs (`normalizeSocialUrl`) and cascades across `yt-dlp` (with `instagram-cookie.txt`, `skipDownload: true`, and `ignoreNoFormatsError: true` so photo/multi-image carousels emit thumbnail metadata instead of failing `No video formats found!`), `igdl()`, `aio()`, and social crawler OpenGraph HTML (`facebookexternalhit/1.1` / `WhatsApp/2.23.20.0`), intentionally continuing past `yt-dlp` whenever `/p/` or `/share/` carousels return `<= 1` item so multi-slide posts are preserved in full (`collected.length > 1`). Accepts optional `InstagramExtractorDeps` overrides for deterministic offline fallback unit tests.

### `deliverInstagramOrThreadsMedia({ sock, jid, quoted, result }): Promise<{ deliveredCount: number; mediaSummary: string }>`
- **Single Media**: Downloads bounded buffer with `Referer` header, sniffs bytes via `sniffMediaBuffer()`, skips proxy HTML pages, normalizes images (`normalizeImageForWhatsapp()` -> `image/jpeg`) and transcodes videos (`transcodeForWhatsapp()` -> `video/mp4`).
- **Multi-Media Carousels**: Passes ordered slides with platform `Referer` headers to `sendMediaAlbumFromUrls()`, falling back to `yt-dlp` file download if direct URL fetching sends `0` slides.
