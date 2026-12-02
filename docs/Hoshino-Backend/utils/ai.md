---
tags: [memory, backend, utils, ai, gemini, rag]
aliases: [GeminiAI, chatWithHoshinoAgent, chatWithGeneralAI, buildSchaleKnowledgeContext]
updated: 2026-12-02
---

# 🤖 Gemini AI & Autonomous Hoshino Persona (`ai.ts`)

**Source Code**: [Hoshino-Backend/src/utils/ai.ts](../../../Hoshino-Backend/src/utils/ai.ts)

> [!NOTE]
> Drives both the roleplay agentic AI ([[Hoshino-Backend/commands/bluearchive/hoshino|hoshino.ts]]) and neutral General AI assistant ([[Hoshino-Backend/commands/utility/ai|ai.ts]]), using local SchaleDB RAG grounding, multi-model Gemini fallback with auto-continuation, isolated conversation memory caches, and `[[EXECUTE_CMD]]` intent parsing.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/logger|logger]], [[Hoshino-Backend/utils/schaledb|schaledb]] (`formatArmorType`, `formatBulletType`, `formatSquadType`, `getSchaleRaids`, `getSchaleStudents`, `getStudentMatchScore`)
- **Consumers**: [[Hoshino-Backend/commands/bluearchive/hoshino|hoshino.ts]], [[Hoshino-Backend/commands/utility/ai|ai.ts]]

---

## 📦 Exported Interfaces

- **`AIMediaAttachment`**: `{ mimeType: string; dataBase64: string; label?: string }`
- **`AIChatOptions`**: `{ agentId?: string; prefix?: string; contextInfo?: string; attachments?: AIMediaAttachment[] }`
- **`HoshinoCommandAction`**: `{ command: string; args: string[] }`
- **`HoshinoAgentResponse`**: `{ reply: string; action: HoshinoCommandAction | null; mood: StudentMood }`

---

## 🔧 Functions & Pipeline

### `buildSchaleKnowledgeContext(prompt: string): Promise<string>`
- Extracts non-stopword candidate unigrams & bigrams from `prompt`.
- Loads `getSchaleStudents()` & `getSchaleRaids()`:
  1. Injects up to 5 students with `getStudentMatchScore(...) >= 5000` (bio, academy, club, stats/role, EX skill).
  2. Lists up to 35 school roster names if any Kivotos school keyword (`Abydos`, `Gehenna`, `Trinity`, `Millennium`, `Hyakkiyako`, `Shanhaijing`, `RedWinter`, `Valkyrie`, `SRT`, `Arius`, `Highlander`) is matched.
  3. Injects up to 3 matching Total Assault Raid Bosses from `raids.json`.
- **Error Handling**: Warns via `logger.warn` and returns `""` cleanly on failure.

### `getHoshinoSystemInstruction(prefix = "!", contextInfo?: string): string`
Builds Takanashi Hoshino's system prompt combining laid-back `"Oji-san"` casual traits with serious tactician behavior, authorized command catalog (including interactive `poll`, `pollresult`, `event`, `eventresult`, `pinmsg`, `unpinmsg`, `album`, sticker/media converters `soundsticker`, `swm`, `toimg`, `tovideo`, `toaudio`, `tovn`, `toptv`, and lookups `getpp`, `cekwa`, `bio`, `channelinfo`), role-based execution rules (`[[EXECUTE_CMD: nama_command | argumen_lengkap]]`), and appended live telemetry + SchaleDB RAG context.

### `getGeneralAISystemInstruction(contextInfo?: string): string`
Builds a strictly neutral AI assistant prompt forbidding `"Sensei"` / Hoshino persona mannerisms, formatted for WhatsApp markdown.

### Internal Model Execution (`callGemini`)
- **Model Fallback Chain (`GEMINI_MODELS`)**: `gemini-3.6-flash` -> `gemini-3.5-flash` -> `gemini-3.7-flash` -> `gemini-3.8-flash` (each with `maxOutputTokens: 16384`, `temperature: 0.75`, `AbortSignal.timeout(22000)`).
- **Safety Settings (`GEMINI_SAFETY_SETTINGS`)**: `BLOCK_NONE` for Harassment/Hate/Dangerous Content and `BLOCK_ONLY_HIGH` for Sexually Explicit so Blue Archive battle/command queries are not falsely blocked.
- **Multi-Part & Continuation**: `extractGeminiCandidateText()` concatenates non-thought text parts (`!p.thought`). When `finishReason === "MAX_TOKENS"`, sends one automatic continuation follow-up and appends it.
- **Error Handling**: Throws explicit error when `GEMINI_API_KEY` is unset, or throws `lastError` / `"Failed to generate response from Gemini AI."` after exhausting all models.

### `parseHoshinoAgentResponse(rawReply: string): HoshinoAgentResponse`
Extracts and strips `[[EXECUTE_CMD: command | args]]` tag via regex, splitting whitespace args and lowercasing `command`.

### Conversation Handlers & Memory Reset
- **`chatWithHoshinoAgent(userJid, prompt, options?)`** / **`chatWithHoshino(userJid, prompt, options?)`**: Maintains up to 10 turns (`5` user + `5` model) under `hoshino:${agentId}:${userJid}` (or `hoshino:${userJid}`), stores cleaned replies without raw action tags.
- **`chatWithGeneralAI(userJid, prompt, options?)`**: Maintains isolated 10-turn history under `general:${agentId}:${userJid}`.
- **`resetHoshinoMemory(userJid, agentId?)`** / **`resetGeneralAIMemory(userJid, agentId?)`** / **`resetAIMemory(userJid, agentId?)`**: Deletes cached conversation history keys.
