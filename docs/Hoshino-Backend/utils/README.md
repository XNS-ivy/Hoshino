---
tags: [memory, moc, backend, utils]
aliases: [Backend Utilities MOC, Utils MOC]
updated: 2026-12-08
---

# 🧰 Hoshino Backend - Utilities MOC

> [!NOTE]
> Map of Content for shared infrastructure, AI, Blue Archive databases, sticker/media engines, and social media scrapers under `Hoshino-Backend/src/utils/`.
> Jump to directory: [src/utils](../../../Hoshino-Backend/src/utils)

## 📑 Infrastructure & Core Utilities
- [[Hoshino-Backend/utils/db|Database Pool & Schema (`db.ts`)]] — Bun SQL client & idempotent DDL for `auth.*` and `public.*` schemas.
- [[Hoshino-Backend/utils/cookies|Downloader Cookies (`cookies.ts`)]] — CRUD, Netscape/JSON normalization & dynamic `yt-dlp` resolution for `cookies/*-cookie.txt`.
- [[Hoshino-Backend/utils/logger|Logger (`logger.ts`)]] — ANSI console + rotating daily `.log` file logger, semantic error naming, secret redaction, crash/breadcrumb hooks, and log flush APIs.
- [[Hoshino-Backend/utils/media|Media Transcoder (`media.ts`)]] — `transcodeForWhatsapp()` H.264/AAC MP4 & GIF transcoder with bounded subprocess timeouts.
- [[Hoshino-Backend/utils/networkGuard|SSRF & Timeout Guard (`networkGuard.ts`)]] — SSRF private-IP filtering, `fetchBoundedBuffer()`, `withTimeout()`, and `runCommandWithTimeout()`.
- [[Hoshino-Backend/utils/ytdlp|Cancellable yt-dlp Runner (`ytdlp.ts`)]] — Subprocess-killing `yt-dlp` timeout wrapper (`execYtdlpWithTimeout`, `runYtdlpJson`, `runYtdlpDownload`) & isolated temp file resolver.
- [[Hoshino-Backend/utils/sticker|Sticker Engine (`sticker.ts`)]] — Static `sharp` WebP, 6-tier `ffmpeg` animated WebP compressor, and EXIF metadata writer.
- [[Hoshino-Backend/utils/quoteSticker|Quote & Brat Stickers (`quoteSticker.ts`)]] — Headless SVG + `sharp` renderer for Quote Chat Bubble (`.qc`) and `.brat` WebP stickers.

## 🤖 AI & Blue Archive Domain Utilities
- [[Hoshino-Backend/utils/ai|Gemini AI & Hoshino Agent (`ai.ts`)]] — Hoshino persona (`[[EXECUTE_CMD]]`, `[[MOOD]]`), General AI, multimodal `inlineData` vision/audio/PDF support, model fallback chain, auto-continuation, and local SchaleDB RAG.
- [[Hoshino-Backend/utils/expressions|Student Expressions Engine (`expressions.ts`)]] — `kivotos-unofficial-expressions` catalog cache, curated Hoshino mood map, all-145-student portrait resolver, and WebP EXIF sticker renderer.
- [[Hoshino-Backend/utils/schaledb|SchaleDB Engine (`schaledb.ts`)]] — Student/Item/Equipment/Raid JSON caching, fuzzy scorer, gacha simulator, skill recipe resolver, and combat calculator.
- [[Hoshino-Backend/utils/momotalkScraper|MomoTalk Scraper & Renderer (`momotalkScraper.ts`)]] — `bluearchive.wiki` wikitext parser + `sharp` SVG-to-PNG messenger card renderer.

## 📥 Media & Image Scrapers (With Optional Dynamic `yt-dlp` Cookies)
- [[Hoshino-Backend/utils/facebook|Facebook Scraper (`facebook.ts`)]]
- [[Hoshino-Backend/utils/instagram|Instagram & Threads Downloader (`instagram.ts`)]]
- [[Hoshino-Backend/utils/tiktok|TikTok Scraper (`tiktok.ts`)]]
- [[Hoshino-Backend/utils/twitter|Twitter / X Scraper (`twitter.ts`)]]
- [[Hoshino-Backend/utils/waifu|Waifu / NekosAPI Client (`waifu.ts`)]]
- [[Hoshino-Backend/utils/youtube|YouTube Scraper (`youtube.ts`)]]

## 🧭 Navigation
- **Parent MOC**: [[Hoshino-Backend/README|Hoshino Backend MOC]]
- **Overview Hub**: [[Hoshino-Backend/utils/utils|Legacy Utilities Summary]]
