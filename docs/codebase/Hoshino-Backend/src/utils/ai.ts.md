---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/utils/ai.ts`

**Source**: [ai.ts](../../../../../Hoshino-Backend/src/utils/ai.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 877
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
| `getHoshinoSystemInstruction` | `function` | [L310-L411](../../../../../Hoshino-Backend/src/utils/ai.ts#L310-L411) | Builds dynamic Hoshino System Instruction with agent-specific prefix, group/mention context, local SchaleDB RAG knowledge, and autonomous command execution protocol. |
| `getGeneralAISystemInstruction` | `function` | [L416-L436](../../../../../Hoshino-Backend/src/utils/ai.ts#L416-L436) | Builds General AI System Instruction (strictly neutral & decoupled from Hoshino roleplay). |
| `GeminiModelSpec` | `interface` | [L438-L442](../../../../../Hoshino-Backend/src/utils/ai.ts#L438-L442) | `interface GeminiModelSpec {` |
| `markModelCooldown` | `function` | [L483-L489](../../../../../Hoshino-Backend/src/utils/ai.ts#L483-L489) | `function markModelCooldown(modelName: string, status?: number): void {` |
| `getCandidateModels` | `function` | [L491-L497](../../../../../Hoshino-Backend/src/utils/ai.ts#L491-L497) | `function getCandidateModels(): GeminiModelSpec[] {` |
| `GeminiCandidatePart` | `interface` | [L518-L521](../../../../../Hoshino-Backend/src/utils/ai.ts#L518-L521) | `interface GeminiCandidatePart {` |
| `GeminiResponsePayload` | `interface` | [L523-L530](../../../../../Hoshino-Backend/src/utils/ai.ts#L523-L530) | `interface GeminiResponsePayload {` |
| `extractGeminiCandidateText` | `function` | [L535-L538](../../../../../Hoshino-Backend/src/utils/ai.ts#L535-L538) | Extracts all non-thought text parts from a Gemini candidate response so multi-part answers are never truncated. |
| `buildGeminiUserParts` | `function` | [L564-L582](../../../../../Hoshino-Backend/src/utils/ai.ts#L564-L582) | Builds the Gemini user turn parts array combining optional inline media payloads with text prompt. |
| `callGemini` | `function` | [L588-L718](../../../../../Hoshino-Backend/src/utils/ai.ts#L588-L718) | Calls Google Gemini REST API with multi-turn history, high output token budget, relaxed game/command safety thresholds, multi-part extraction, and automatic continuation if cut off by MAX_TOKENS. |
| `parseHoshinoAgentResponse` | `function` | [L723-L748](../../../../../Hoshino-Backend/src/utils/ai.ts#L723-L748) | Parses any '[ [EXECUTE_CMD: command \| args...] ]' and '[ [MOOD: ...] ]' tags from Hoshino's response. |
| `chatWithHoshinoAgent` | `function` | [L754-L795](../../../../../Hoshino-Backend/src/utils/ai.ts#L754-L795) | Chat with Hoshino AI Persona (Blue Archive), automatically grounding with local SchaleDB JSON and parsing any autonomous command action. |
| `chatWithHoshino` | `function` | [L800-L807](../../../../../Hoshino-Backend/src/utils/ai.ts#L800-L807) | Backwards-compatible wrapper for chatting with Hoshino AI Persona (returns text reply). |
| `chatWithGeneralAI` | `function` | [L812-L848](../../../../../Hoshino-Backend/src/utils/ai.ts#L812-L848) | Chat with General AI Assistant (strictly isolated from Hoshino persona, with SchaleDB fact grounding if queried). |
| `resetHoshinoMemory` | `function` | [L853-L858](../../../../../Hoshino-Backend/src/utils/ai.ts#L853-L858) | Clears Hoshino AI persona conversation memory for a user. |
| `resetGeneralAIMemory` | `function` | [L863-L868](../../../../../Hoshino-Backend/src/utils/ai.ts#L863-L868) | Clears General AI conversation memory for a user. |
| `resetAIMemory` | `function` | [L873-L876](../../../../../Hoshino-Backend/src/utils/ai.ts#L873-L876) | Clears all AI conversation memory for a user. |
