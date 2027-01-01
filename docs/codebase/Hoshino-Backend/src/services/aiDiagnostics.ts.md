---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/services/aiDiagnostics.ts`

**Source**: [aiDiagnostics.ts](../../../../../Hoshino-Backend/src/services/aiDiagnostics.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 504
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `classifySpeedTier` | `function` | [L21-L25](../../../../../Hoshino-Backend/src/services/aiDiagnostics.ts#L21-L25) | `export function classifySpeedTier(latencyMs: number): AiSpeedTier {` |
| `extractAndValidateJson` | `function` | [L27-L43](../../../../../Hoshino-Backend/src/services/aiDiagnostics.ts#L27-L43) | `export function extractAndValidateJson(raw: string): boolean {` |
| `fetchProviderModelsLive` | `function` | [L48-L55](../../../../../Hoshino-Backend/src/services/aiDiagnostics.ts#L48-L55) | Fetches live models for a saved provider (or an unsaved draft key/baseUrl override) and caches results. |
| `runProviderProbe` | `function` | [L92-L100](../../../../../Hoshino-Backend/src/services/aiDiagnostics.ts#L92-L100) | Runs a 'quick', 'quality' (Indonesian + JSON + Hoshino Persona), or 'custom' probe against a provider. |
| `compareAiProviders` | `function` | [L341-L345](../../../../../Hoshino-Backend/src/services/aiDiagnostics.ts#L341-L345) | Benchmarks 2–4 provider/model pairs side by side on the exact same prompt. |
| `PlaygroundChatResponse` | `interface` | [L418-L430](../../../../../Hoshino-Backend/src/services/aiDiagnostics.ts#L418-L430) | `export interface PlaygroundChatResponse {` |
| `runPlaygroundChat` | `function` | [L436-L443](../../../../../Hoshino-Backend/src/services/aiDiagnostics.ts#L436-L443) | Interactive multi-turn Web Console chatbot tester supporting Hoshino Persona, General Assistant, custom system prompts, and explicit provider/model or Auto Router. |
