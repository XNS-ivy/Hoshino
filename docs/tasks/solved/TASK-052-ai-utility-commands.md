---
id: TASK-052
status: solved
tags: [task, solved, backend, utility, ai, gemini]
aliases: [TASK-052, AI Utility Commands]
created: 2026-12-25
updated: 2026-12-25
---

# ✅ `TASK-052`: AI & Utility Commands (`.summary`, `.stt`, `.ocr`, `.translate`)

> **Status**: ✅ Solved
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

---

## 🎯 Objective & Scope

Added 4 clean, stateless single-responsibility AI utility commands reusing Hoshino's Gemini multimodal stack (`callGemini` + `resolveAiMediaAttachments` + `messageRepository.getRecentMessagesForChat`):

1. **Stateless Gemini helper (`runGeminiTask`)** in [ai.ts](../../../Hoshino-Backend/src/utils/ai.ts): executes single-shot prompts with optional attachments without polluting `.ai` chat memory or invoking SchaleDB lookups.
2. **`.summary` / `.rangkum` / `.tldr`** ([summary.ts](../../../Hoshino-Backend/src/commands/utility/summary.ts)): summarizes the last `N` chat messages (`10..150`, default `50`) into concise topics and key points.
3. **`.stt` / `.transcribe` / `.transkrip`** ([stt.ts](../../../Hoshino-Backend/src/commands/utility/stt.ts)): transcribes replied/attached voice notes or audio files verbatim.
4. **`.ocr` / `.readtext` / `.bacateks`** ([ocr.ts](../../../Hoshino-Backend/src/commands/utility/ocr.ts)): extracts text faithfully from replied/attached images or stickers.
5. **`.tr` / `.translate` / `.tl`** ([translate.ts](../../../Hoshino-Backend/src/commands/utility/translate.ts)): translates replied or inline text with auto-detected source language (default target: Indonesian `id`).
6. **Unit Tests**: [aiUtilityCommands.test.ts](../../../Hoshino-Backend/tests/aiUtilityCommands.test.ts).

---

## ✅ Verification

- `bun run typecheck`: passed (`0` errors)
- `bunx biome lint .`: passed (`198` files, `0` errors)
- `bun test ./tests/aiUtilityCommands.test.ts`: **`3 pass, 0 fail`** (`12` assertions)
