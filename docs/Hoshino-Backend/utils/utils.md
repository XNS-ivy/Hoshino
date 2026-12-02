---
tags: [memory, backend, utils, helpers, database, logger, ffmpeg, ai, schaledb, momotalk]
aliases: [Utilities Index, src/utils/]
updated: 2026-12-02
---

# 🧰 Backend Utilities Overview (`src/utils/`)

> [!NOTE]
> Hub linking the 13 per-file utility memory notes under [[Hoshino-Backend/utils/README|Backend Utilities MOC]].
> Source directory: [Hoshino-Backend/src/utils](../../../Hoshino-Backend/src/utils)

## 📑 Module Index
1. [[Hoshino-Backend/utils/db|Database Client & Schema (`db.ts`)]] — Bun SQL connection pool and idempotent PostgreSQL DDL initialization (`auth` & `public` schemas + indexes).
2. [[Hoshino-Backend/utils/logger|Global Logger (`logger.ts`)]] — Caller-location logger, semantic Crashlytics error classifier, secret redactor, daily log rotation, and `flushLogs()`.
3. [[Hoshino-Backend/utils/networkGuard|SSRF & Timeout Guard (`networkGuard.ts`)]] — Private/reserved IP blocking, streaming size-capped `fetchBoundedBuffer()`, and child-process `runCommandWithTimeout()`.
3. [[Hoshino-Backend/utils/sticker|Sticker Engine (`sticker.ts`)]] — `parseStickerOptions`, `writeExif`, `makeSticker` (`sharp`), 6-tier `makeAnimatedSticker` (`ffmpeg` <= 850 KB), and `makeSoundSticker` (WebP + Ogg/Opus).
4. [[Hoshino-Backend/utils/media|Media Transcoder (`media.ts`)]] — `transcodeForWhatsapp()`, `convertToMp3()`, `convertToVoiceNote()`, `convertToVideoNote()`, `convertStickerWebpToMp4()`.
5. [[Hoshino-Backend/utils/ai|Gemini AI Engine (`ai.ts`)]] — Multi-model Gemini fallback chain, SchaleDB RAG grounding, isolated Hoshino Agent vs General AI memory, and `[[EXECUTE_CMD]]` parser.
6. [[Hoshino-Backend/utils/schaledb|SchaleDB Engine (`schaledb.ts`)]] — Local 7-day JSON caches (`students`, `items`, `equipment`, `raids`), student match scoring, gacha roll simulator, skill upgrade recipes, and combat stat calculator.
7. [[Hoshino-Backend/utils/momotalkScraper|MomoTalk Scraper & Card Renderer (`momotalkScraper.ts`)]] — MediaWiki `{{MomoTalk}}` wikitext scraper & `sharp` SVG-to-PNG card generator.
8. [[Hoshino-Backend/utils/youtube|YouTube Downloader (`youtube.ts`)]] — `fetchYoutubeMetadata` and `downloadYoutubeMedia` (`mp4`/`mp3`).
9. [[Hoshino-Backend/utils/tiktok|TikTok Downloader (`tiktok.ts`)]] — No-watermark video, audio MP3, and photo slides downloader.
10. [[Hoshino-Backend/utils/facebook|Facebook Downloader (`facebook.ts`)]] — `yt-dlp` -> `btch-downloader` `fbdown` -> link preview photo fallback chain.
11. [[Hoshino-Backend/utils/twitter|Twitter / X Downloader (`twitter.ts`)]] — Video, GIF, single image, and multi-photo tweet media extractor.
12. [[Hoshino-Backend/utils/waifu|NekosAPI Client (`waifu.ts`)]] — SFW/NSFW anime artwork client with tag resolver and image converter.
