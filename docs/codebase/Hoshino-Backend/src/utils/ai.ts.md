---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-25
---

# `Hoshino-Backend/src/utils/ai.ts`

**Source**: [ai.ts](../../../../../Hoshino-Backend/src/utils/ai.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 876
- **Symbols**: 24

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `AIMediaAttachment` | `interface` | [L19-L23](../../../../../Hoshino-Backend/src/utils/ai.ts#L19-L23) | `export interface AIMediaAttachment {` |
| `GeminiInputPart` | `type` | [L25-L26](../../../../../Hoshino-Backend/src/utils/ai.ts#L25-L26) | `export type GeminiInputPart =` |
| `ChatTurn` | `interface` | [L29-L32](../../../../../Hoshino-Backend/src/utils/ai.ts#L29-L32) | `interface ChatTurn {` |
| `AIChatOptions` | `interface` | [L34-L39](../../../../../Hoshino-Backend/src/utils/ai.ts#L34-L39) | `export interface AIChatOptions {` |
| `HoshinoCommandAction` | `interface` | [L41-L44](../../../../../Hoshino-Backend/src/utils/ai.ts#L41-L44) | `export interface HoshinoCommandAction {` |
| `HoshinoAgentResponse` | `interface` | [L46-L50](../../../../../Hoshino-Backend/src/utils/ai.ts#L46-L50) | `export interface HoshinoAgentResponse {` |
| `buildSchaleKnowledgeContext` | `function` | [L147-L304](../../../../../Hoshino-Backend/src/utils/ai.ts#L147-L304) | Queries the local SchaleDB JSON cache ('data/schaledb/students.json' and 'raids.json') to ground the AI in verified facts about any student, school, or raid boss mentioned in the prompt. |
| `getHoshinoSystemInstruction` | `function` | [L310-L412](../../../../../Hoshino-Backend/src/utils/ai.ts#L310-L412) | Builds dynamic Hoshino System Instruction with agent-specific prefix, group/mention context, local SchaleDB RAG knowledge, and autonomous command execution protocol. |
| `getGeneralAISystemInstruction` | `function` | [L417-L437](../../../../../Hoshino-Backend/src/utils/ai.ts#L417-L437) | Builds General AI System Instruction (strictly neutral & decoupled from Hoshino roleplay). |
| `GeminiModelSpec` | `interface` | [L439-L443](../../../../../Hoshino-Backend/src/utils/ai.ts#L439-L443) | `interface GeminiModelSpec {` |
| `markModelCooldown` | `function` | [L484-L488](../../../../../Hoshino-Backend/src/utils/ai.ts#L484-L488) | `function markModelCooldown(modelName: string, status?: number): void {` |
| `getCandidateModels` | `function` | [L490-L496](../../../../../Hoshino-Backend/src/utils/ai.ts#L490-L496) | `function getCandidateModels(): GeminiModelSpec[] {` |
| `GeminiCandidatePart` | `interface` | [L517-L520](../../../../../Hoshino-Backend/src/utils/ai.ts#L517-L520) | `interface GeminiCandidatePart {` |
| `GeminiResponsePayload` | `interface` | [L522-L529](../../../../../Hoshino-Backend/src/utils/ai.ts#L522-L529) | `interface GeminiResponsePayload {` |
| `extractGeminiCandidateText` | `function` | [L534-L537](../../../../../Hoshino-Backend/src/utils/ai.ts#L534-L537) | Extracts all non-thought text parts from a Gemini candidate response so multi-part answers are never truncated. |
| `buildGeminiUserParts` | `function` | [L563-L581](../../../../../Hoshino-Backend/src/utils/ai.ts#L563-L581) | Builds the Gemini user turn parts array combining optional inline media payloads with text prompt. |
| `callGemini` | `function` | [L587-L717](../../../../../Hoshino-Backend/src/utils/ai.ts#L587-L717) | Calls Google Gemini REST API with multi-turn history, high output token budget, relaxed game/command safety thresholds, multi-part extraction, and automatic continuation if cut off by MAX_TOKENS. |
| `parseHoshinoAgentResponse` | `function` | [L722-L747](../../../../../Hoshino-Backend/src/utils/ai.ts#L722-L747) | Parses any '[ [EXECUTE_CMD: command \| args...] ]' and '[ [MOOD: ...] ]' tags from Hoshino's response. |
| `chatWithHoshinoAgent` | `function` | [L753-L794](../../../../../Hoshino-Backend/src/utils/ai.ts#L753-L794) | Chat with Hoshino AI Persona (Blue Archive), automatically grounding with local SchaleDB JSON and parsing any autonomous command action. |
| `chatWithHoshino` | `function` | [L799-L806](../../../../../Hoshino-Backend/src/utils/ai.ts#L799-L806) | Backwards-compatible wrapper for chatting with Hoshino AI Persona (returns text reply). |
| `chatWithGeneralAI` | `function` | [L811-L847](../../../../../Hoshino-Backend/src/utils/ai.ts#L811-L847) | Chat with General AI Assistant (strictly isolated from Hoshino persona, with SchaleDB fact grounding if queried). |
| `resetHoshinoMemory` | `function` | [L852-L857](../../../../../Hoshino-Backend/src/utils/ai.ts#L852-L857) | Clears Hoshino AI persona conversation memory for a user. |
| `resetGeneralAIMemory` | `function` | [L862-L867](../../../../../Hoshino-Backend/src/utils/ai.ts#L862-L867) | Clears General AI conversation memory for a user. |
| `resetAIMemory` | `function` | [L872-L875](../../../../../Hoshino-Backend/src/utils/ai.ts#L872-L875) | Clears all AI conversation memory for a user. |
