---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-31
---

# `Hoshino-Backend/src/utils/ai.ts`

**Source**: [ai.ts](../../../../../Hoshino-Backend/src/utils/ai.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 713
- **Symbols**: 26

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `AIMediaAttachment` | `interface` | [L21-L25](../../../../../Hoshino-Backend/src/utils/ai.ts#L21-L25) | `export interface AIMediaAttachment {` |
| `GeminiInputPart` | `type` | [L27-L28](../../../../../Hoshino-Backend/src/utils/ai.ts#L27-L28) | `export type GeminiInputPart =` |
| `ChatTurn` | `interface` | [L30-L33](../../../../../Hoshino-Backend/src/utils/ai.ts#L30-L33) | `interface ChatTurn {` |
| `AIChatOptions` | `interface` | [L35-L50](../../../../../Hoshino-Backend/src/utils/ai.ts#L35-L50) | `export interface AIChatOptions {` |
| `HoshinoCommandAction` | `interface` | [L52-L55](../../../../../Hoshino-Backend/src/utils/ai.ts#L52-L55) | `export interface HoshinoCommandAction {` |
| `HoshinoAgentResponse` | `interface` | [L57-L61](../../../../../Hoshino-Backend/src/utils/ai.ts#L57-L61) | `export interface HoshinoAgentResponse {` |
| `buildSchaleKnowledgeContext` | `function` | [L70-L72](../../../../../Hoshino-Backend/src/utils/ai.ts#L70-L72) | Queries the local SchaleDB JSON caches ('students.json', 'raids.json', 'items.json', 'equipment.json') to ground the AI in verified facts about any student, school, raid boss, item, or gear mentioned. |
| `getHoshinoSystemInstruction` | `function` | [L81-L183](../../../../../Hoshino-Backend/src/utils/ai.ts#L81-L183) | Builds dynamic Hoshino System Instruction with agent-specific prefix, group/mention context, local SchaleDB RAG knowledge, and autonomous command execution protocol. |
| `getGeneralAISystemInstruction` | `function` | [L188-L208](../../../../../Hoshino-Backend/src/utils/ai.ts#L188-L208) | Builds General AI System Instruction (strictly neutral & decoupled from Hoshino roleplay). |
| `GeminiModelSpec` | `interface` | [L210-L214](../../../../../Hoshino-Backend/src/utils/ai.ts#L210-L214) | `interface GeminiModelSpec {` |
| `markModelCooldown` | `function` | [L259-L263](../../../../../Hoshino-Backend/src/utils/ai.ts#L259-L263) | `function markModelCooldown(modelName: string, status?: number): void {` |
| `getCandidateModels` | `function` | [L265-L271](../../../../../Hoshino-Backend/src/utils/ai.ts#L265-L271) | `function getCandidateModels(): GeminiModelSpec[] {` |
| `GeminiCandidatePart` | `interface` | [L292-L295](../../../../../Hoshino-Backend/src/utils/ai.ts#L292-L295) | `interface GeminiCandidatePart {` |
| `GeminiResponsePayload` | `interface` | [L297-L304](../../../../../Hoshino-Backend/src/utils/ai.ts#L297-L304) | `interface GeminiResponsePayload {` |
| `extractGeminiCandidateText` | `function` | [L309-L312](../../../../../Hoshino-Backend/src/utils/ai.ts#L309-L312) | Extracts all non-thought text parts from a Gemini candidate response so multi-part answers are never truncated. |
| `buildGeminiUserParts` | `function` | [L338-L356](../../../../../Hoshino-Backend/src/utils/ai.ts#L338-L356) | Builds the Gemini user turn parts array combining optional inline media payloads with text prompt. |
| `callGemini` | `function` | [L362-L367](../../../../../Hoshino-Backend/src/utils/ai.ts#L362-L367) | Calls Google Gemini REST API with multi-turn history, high output token budget, relaxed game/command safety thresholds, multi-part extraction, and automatic continuation if cut off by MAX_TOKENS. |
| `parseHoshinoAgentResponse` | `function` | [L501-L526](../../../../../Hoshino-Backend/src/utils/ai.ts#L501-L526) | Parses any '[ [EXECUTE_CMD: command \| args...] ]' and '[ [MOOD: ...] ]' tags from Hoshino's response. |
| `chatWithHoshinoAgent` | `function` | [L533-L604](../../../../../Hoshino-Backend/src/utils/ai.ts#L533-L604) | Chat with Hoshino AI Persona (Blue Archive), supporting full-throttle passive mentions, concise WhatsApp replies, curated signature noises with anti-repetition, dynamic local SchaleDB & command grounding, and isolated quoted-message context. |
| `chatWithHoshinoPassive` | `function` | [L609-L619](../../../../../Hoshino-Backend/src/utils/ai.ts#L609-L619) | Convenience wrapper for Full-Throttle passive mentions & replies using the concise Hoshino persona. |
| `chatWithHoshino` | `function` | [L624-L631](../../../../../Hoshino-Backend/src/utils/ai.ts#L624-L631) | Backwards-compatible wrapper for chatting with Hoshino AI Persona (returns text reply). |
| `chatWithGeneralAI` | `function` | [L636-L672](../../../../../Hoshino-Backend/src/utils/ai.ts#L636-L672) | Chat with General AI Assistant (strictly isolated from Hoshino persona, with SchaleDB fact grounding if queried). |
| `runGeminiTask` | `function` | [L678-L684](../../../../../Hoshino-Backend/src/utils/ai.ts#L678-L684) | Executes a single-shot stateless Gemini prompt (with optional media attachments) without polluting per-user chat memory or invoking SchaleDB context lookups. |
| `resetHoshinoMemory` | `function` | [L689-L694](../../../../../Hoshino-Backend/src/utils/ai.ts#L689-L694) | Clears Hoshino AI persona conversation memory for a user. |
| `resetGeneralAIMemory` | `function` | [L699-L704](../../../../../Hoshino-Backend/src/utils/ai.ts#L699-L704) | Clears General AI conversation memory for a user. |
| `resetAIMemory` | `function` | [L709-L712](../../../../../Hoshino-Backend/src/utils/ai.ts#L709-L712) | Clears all AI conversation memory for a user. |
