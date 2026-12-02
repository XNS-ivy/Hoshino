---
tags: [memory, backend, utils, bluearchive, expressions, stickers]
aliases: [ExpressionsEngine, HOSHINO_CURATED_MOOD_MAP, getHoshinoReactionSticker, getStudentExpressionFaceDataUri]
updated: 2026-12-02
---

# 😊 Student Expressions Engine (`expressions.ts`)

**Source Code**: [Hoshino-Backend/src/utils/expressions.ts](../../../Hoshino-Backend/src/utils/expressions.ts)

> [!NOTE]
> Lazily caches and serves community Blue Archive character expression sprites from `kivotos-unofficial-expressions.pages.dev` (`catalog.json` + R2/jsDelivr/GitHub mirrors) with curated Hoshino mood mappings, all-student matcher across 145 students, `sharp` PNG face cropping, 512x512 WebP EXIF sticker output, and artist attribution.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/networkGuard|networkGuard]] (`fetchBoundedBuffer`), [[Hoshino-Backend/utils/sticker|sticker]] (`makeSticker`), [[Hoshino-Backend/utils/schaledb|schaledb]] (`SchaleStudent`), [[Hoshino-Backend/utils/logger|logger]]
- **Consumers**: [[Hoshino-Backend/utils/ai|ai.ts]], [[Hoshino-Backend/utils/momotalkScraper|momotalkScraper.ts]], [[Hoshino-Backend/commands/bluearchive/hoshino|hoshino.ts]], [[Hoshino-Backend/commands/bluearchive/hoshinoemote|hoshinoemote.ts]], [[Hoshino-Backend/commands/utility/qc|qc.ts]]

---

## 📦 Exports & Functions
- **`StudentMood` / `VALID_STUDENT_MOODS`**: `"default" | "sleepy" | "happy" | "smug" | "blush" | "shocked" | "serious" | "sad" | "angry" | "chill"`.
- **`HOSHINO_CURATED_MOOD_MAP`**: Visually verified sprite indices per mood across `CFID_4` (`巴啦啦小凉蛋`) and `CFID_6` (`人名or朽神RM`).
- **`normalizeStudentMood(raw)`**: Normalizes Indonesian/English mood synonyms into canonical `StudentMood`.
- **`inferMoodFromReplyText(text)` / `inferMomoChoiceMood(params)`**: Deterministic mood classifier for AI replies and MomoTalk choices.
- **`getExpressionsCatalog()` / `matchStudentCatalogEntry(catalog, student)`**: 7-day cached loader & multi-language (`en`/`jp`/`zh_cn`) SchaleDB-to-Archive matcher.
- **`getHoshinoReactionSticker(rawMood)`**: Generates/caches framed 512x512 rounded EXIF stickers for `.hoshino` & `.hoshinoemote`.
- **`getStudentExpressionFaceDataUri(student, mood, options?)`** / **`getHoshinoExpressionAvatarBuffer(mood)`**: Produces circular/rounded PNG avatars for `.momotalk` & `.qc`.
