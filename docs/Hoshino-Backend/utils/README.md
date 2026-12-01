---
tags: [memory, moc, backend, utils]
aliases: [Backend Utilities MOC, Utils MOC]
updated: 2026-12-01
---

# 🧰 Hoshino Backend - Utilities MOC

> [!NOTE]
> Map of Content for shared infrastructure, AI, Blue Archive databases, sticker/media engines, and social media scrapers under `Hoshino-Backend/src/utils/`.
> Jump to directory: [src/utils](../../../Hoshino-Backend/src/utils)

## 📑 Infrastructure & Core Utilities
- [[Hoshino-Backend/utils/db|Database Pool & Schema (`db.ts`)]] — Bun SQL client & idempotent DDL for `auth.*` and `public.*` schemas.
- [[Hoshino-Backend/utils/logger|Logger (`logger.ts`)]] — ANSI console + rotating daily `.log` file logger, crash/breadcrumb hooks, and log storage/flush APIs.
- [[Hoshino-Backend/utils/media|Media Transcoder (`media.ts`)]] — `transcodeForWhatsapp()` H.264/AAC MP4 & GIF transcoder.
- [[Hoshino-Backend/utils/sticker|Sticker Engine (`sticker.ts`)]] — Static `sharp` WebP, 6-tier `ffmpeg` animated WebP compressor, and EXIF metadata writer.

## 🤖 AI & Blue Archive Domain Utilities
- [[Hoshino-Backend/utils/ai|Gemini AI & Hoshino Agent (`ai.ts`)]] — Hoshino persona (`[[EXECUTE_CMD]]`), General AI, model fallback chain, auto-continuation, and local SchaleDB RAG.
- [[Hoshino-Backend/utils/schaledb|SchaleDB Engine (`schaledb.ts`)]] — Student/Item/Equipment/Raid JSON caching, fuzzy scorer, gacha simulator, skill recipe resolver, and combat calculator.
- [[Hoshino-Backend/utils/momotalkScraper|MomoTalk Scraper & Renderer (`momotalkScraper.ts`)]] — `bluearchive.wiki` wikitext parser + `sharp` SVG-to-PNG messenger card renderer.

## 📥 Cookie-Free Media & Image Scrapers
- [[Hoshino-Backend/utils/facebook|Facebook Scraper (`facebook.ts`)]]
- [[Hoshino-Backend/utils/tiktok|TikTok Scraper (`tiktok.ts`)]]
- [[Hoshino-Backend/utils/twitter|Twitter / X Scraper (`twitter.ts`)]]
- [[Hoshino-Backend/utils/waifu|Waifu / NekosAPI Client (`waifu.ts`)]]
- [[Hoshino-Backend/utils/youtube|YouTube Scraper (`youtube.ts`)]]

## 🧭 Navigation
- **Parent MOC**: [[Hoshino-Backend/README|Hoshino Backend MOC]]
- **Overview Hub**: [[Hoshino-Backend/utils/utils|Legacy Utilities Summary]]
