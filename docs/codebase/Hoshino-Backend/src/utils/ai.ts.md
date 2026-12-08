---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/utils/ai.ts`

**Source**: [ai.ts](../../../../../Hoshino-Backend/src/utils/ai.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 878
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
| `markModelCooldown` | `function` | [L484-L490](../../../../../Hoshino-Backend/src/utils/ai.ts#L484-L490) | `function markModelCooldown(modelName: string, status?: number): void {` |
| `getCandidateModels` | `function` | [L492-L498](../../../../../Hoshino-Backend/src/utils/ai.ts#L492-L498) | `function getCandidateModels(): GeminiModelSpec[] {` |
| `GeminiCandidatePart` | `interface` | [L519-L522](../../../../../Hoshino-Backend/src/utils/ai.ts#L519-L522) | `interface GeminiCandidatePart {` |
| `GeminiResponsePayload` | `interface` | [L524-L531](../../../../../Hoshino-Backend/src/utils/ai.ts#L524-L531) | `interface GeminiResponsePayload {` |
| `extractGeminiCandidateText` | `function` | [L536-L539](../../../../../Hoshino-Backend/src/utils/ai.ts#L536-L539) | Extracts all non-thought text parts from a Gemini candidate response so multi-part answers are never truncated. |
| `buildGeminiUserParts` | `function` | [L565-L583](../../../../../Hoshino-Backend/src/utils/ai.ts#L565-L583) | Builds the Gemini user turn parts array combining optional inline media payloads with text prompt. |
| `callGemini` | `function` | [L589-L719](../../../../../Hoshino-Backend/src/utils/ai.ts#L589-L719) | Calls Google Gemini REST API with multi-turn history, high output token budget, relaxed game/command safety thresholds, multi-part extraction, and automatic continuation if cut off by MAX_TOKENS. |
| `parseHoshinoAgentResponse` | `function` | [L724-L749](../../../../../Hoshino-Backend/src/utils/ai.ts#L724-L749) | Parses any '[ [EXECUTE_CMD: command \| args...] ]' and '[ [MOOD: ...] ]' tags from Hoshino's response. |
| `chatWithHoshinoAgent` | `function` | [L755-L796](../../../../../Hoshino-Backend/src/utils/ai.ts#L755-L796) | Chat with Hoshino AI Persona (Blue Archive), automatically grounding with local SchaleDB JSON and parsing any autonomous command action. |
| `chatWithHoshino` | `function` | [L801-L808](../../../../../Hoshino-Backend/src/utils/ai.ts#L801-L808) | Backwards-compatible wrapper for chatting with Hoshino AI Persona (returns text reply). |
| `chatWithGeneralAI` | `function` | [L813-L849](../../../../../Hoshino-Backend/src/utils/ai.ts#L813-L849) | Chat with General AI Assistant (strictly isolated from Hoshino persona, with SchaleDB fact grounding if queried). |
| `resetHoshinoMemory` | `function` | [L854-L859](../../../../../Hoshino-Backend/src/utils/ai.ts#L854-L859) | Clears Hoshino AI persona conversation memory for a user. |
| `resetGeneralAIMemory` | `function` | [L864-L869](../../../../../Hoshino-Backend/src/utils/ai.ts#L864-L869) | Clears General AI conversation memory for a user. |
| `resetAIMemory` | `function` | [L874-L877](../../../../../Hoshino-Backend/src/utils/ai.ts#L874-L877) | Clears all AI conversation memory for a user. |
