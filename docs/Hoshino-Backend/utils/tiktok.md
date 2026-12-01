---
tags: [memory, backend, utils, downloader, tiktok]
aliases: [TikTokDownloader, downloadTikTokMedia, isValidTikTokUrl, formatTikTokCount]
updated: 2026-12-01
---

# 🎵 TikTok Media Downloader (`tiktok.ts`)

**Source Code**: [Hoshino-Backend/src/utils/tiktok.ts](../../../Hoshino-Backend/src/utils/tiktok.ts)

> [!NOTE]
> Downloads watermark-free TikTok videos, MP3 audio tracks, and multi-photo carousels with engagement statistics.

---

## 🔗 Dependencies
- **Consumers**: [[Hoshino-Backend/commands/downloaders/tiktok|tiktok command]]

---

## 📦 Exported Interfaces
- **`TikTokAuthor`**: `{ name: string; username: string; avatar?: string }`
- **`TikTokResult`**: `{ type: "video" | "audio" | "images"; buffer?: Buffer; images?: string[]; title: string; author: TikTokAuthor; duration?: number; durationFormatted?: string; likes?: number; shares?: number; comments?: number; plays?: number; musicTitle?: string; musicAuthor?: string; musicUrl?: string; url: string; fileName: string; sizeBytes?: number }`

---

## 🔧 Functions
- **`isValidTikTokUrl(input: string): boolean`**: Matches TikTok post and short-link URLs.
- **`formatTikTokCount(count?: number): string`**: Compact numeric formatter (`K` / `M`) for likes, comments, and shares.
- **`downloadTikTokMedia(url: string, mode: "video" | "audio" = "video"): Promise<TikTokResult>`**:
  1. When `mode === "audio"`, fetches `data.music || data.music_info?.play` with `Referer: https://www.tiktok.com/` and returns MP3 buffer (`fileName: ${safeTitle}.mp3`).
  2. When `data.images?.length > 0`, returns image URL array (`type: "images"`) for carousel slides.
  3. Otherwise downloads `data.hdplay || data.play || data.wmplay` (`type: "video"`, `.mp4`).
  - Throws explicit `Error` when music/video URLs are absent or stream download returns non-2xx.
