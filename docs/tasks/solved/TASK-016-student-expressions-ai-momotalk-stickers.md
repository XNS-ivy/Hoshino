---
id: TASK-016
status: solved
tags: [task, solved, backend, bluearchive, expressions, momotalk, stickers, ai]
aliases: [TASK-016, Hoshino and Student Expression Sprites Integration]
created: 2026-12-02
updated: 2026-12-02
---

# ✅ `TASK-016`: Student Expression Sprites Integration (`.hoshino` AI, `.momotalk`, `.hoshinoemote` & `.qc`)

> **Status**: ✅ Solved — Ready for Runtime Verification
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Implemented Scope
1. **Expressions Engine & Curated Mood Catalog ([[Hoshino-Backend/utils/expressions|expressions.ts]])**:
   - Loads and caches `catalog.json` (`kivotos-unofficial-expressions.pages.dev`, 7-day TTL) + visually verified `HOSHINO_CURATED_MOOD_MAP` (`CFID_4` & `CFID_6`, excluding watermarked `#7`) + multi-language SchaleDB-to-Archive matcher across 145 students, lazy R2/jsDelivr/GitHub sprite caching, circular/rounded face PNG cropping, and 512x512 WebP EXIF sticker generation with artist credits.
2. **Dynamic Reaction Stickers in `.hoshino` AI ([[Hoshino-Backend/utils/ai|ai.ts]], [[Hoshino-Backend/commands/bluearchive/hoshino|hoshino.ts]])**:
   - Extended `parseHoshinoAgentResponse()` with `[[MOOD: <mood>]]` tag extraction and deterministic reply mood inference; dispatches matching Hoshino expression stickers automatically after conversational replies (skipping double stickers when delegating sticker commands).
3. **Dual-Avatar Dynamic Expressions in `.momotalk` ([[Hoshino-Backend/utils/momotalkScraper|momotalkScraper.ts]], [[Hoshino-Backend/commands/bluearchive/momotalk|momotalk.ts]])**:
   - Renders opening mood avatars and distinct follow-up reaction mood avatars across matched students, adds rounded `72x72` expression badges on `Relationship Event` boxes + artist attribution footers, and falls back gracefully to official SchaleDB `icon` assets.
4. **Dedicated Reaction Command & `.qc` Expression Mode ([[Hoshino-Backend/commands/bluearchive/hoshinoemote|hoshinoemote.ts]], [[Hoshino-Backend/commands/utility/qc|qc.ts]])**:
   - Added `.hoshinoemote` / `.hoshinoreact` / `.emote` and `--hoshino` / `--mood=<mood>` flags in `.qc`.

## ✅ Verification
- Unit tests in `tests/expressions.test.ts` (5/5 passing) + full backend suite, `bun run typecheck`, `bunx biome lint .`, and `resolve-path.ts --audit` verified cleanly.
