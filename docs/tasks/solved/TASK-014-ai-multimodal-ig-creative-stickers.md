---
id: TASK-014
status: solved
tags: [task, solved, backend, downloaders, ai, stickers]
aliases: [TASK-014, Downloader AI Multimodal and Creative Stickers]
created: 2026-12-02
updated: 2026-12-02
---

# ✅ `TASK-014`: Instagram & Threads Downloader, AI Multimodal Vision/Audio & Creative Stickers

> **Status**: ✅ Solved — Ready for Runtime Verification
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Implemented Scope
1. **Instagram & Threads Downloader (`.ig` / `.reels` / `.threads`)**:
   - Added [[Hoshino-Backend/utils/instagram|instagram.ts]] & [[Hoshino-Backend/commands/downloaders/instagram|instagram.ts]] supporting Reels, Posts, Carousels (`sendMediaAlbumFromUrls` up to 10 items), and Meta Threads via `btch-downloader` (`igdl` / `threads` / `aio`) + `yt-dlp` fallback and WhatsApp MP4 transcoding under strict SSRF/timeout guards.
2. **Gemini AI Multimodal Support (`.ai` & `.hoshino`)**:
   - Extended [[Hoshino-Backend/utils/ai|ai.ts]] with `AIMediaAttachment` / `buildGeminiUserParts` (`inlineData`) while storing lightweight text placeholders in conversation memory.
   - Added `resolveAiMediaAttachments` in [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]] normalizing images, WebP stickers (`sharp` PNG), audio/Voice Notes (`audio/ogg` stripped codec param), PDF documents, short videos, and UTF-8 text/code files for both `.ai` and `.hoshino`.
3. **Creative Stickers (`.qc` & `.brat`)**:
   - Implemented headless SVG + `sharp` pipeline in [[Hoshino-Backend/utils/quoteSticker|quoteSticker.ts]] and dedicated commands [[Hoshino-Backend/commands/utility/qc|qc.ts]] (`--dark`/`--light`, sender avatar fetch & initials fallback) and [[Hoshino-Backend/commands/utility/brat|brat.ts]] (white & `--dark` variants).

## ✅ Verification
- Unit tests in `tests/creativeAiMedia.test.ts` (5/5 passing, verifying URL validation, `inlineData` turn assembly, XML escaping, SVG word wrap, and real WebP EXIF sticker output for dark/light `.qc` and white/dark `.brat`).
- Full backend `bun test` (44 pass, 0 fail), `bun run typecheck`, and `bunx biome lint .` passed cleanly.
