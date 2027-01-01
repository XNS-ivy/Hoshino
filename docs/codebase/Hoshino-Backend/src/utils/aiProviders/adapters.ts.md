---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/utils/aiProviders/adapters.ts`

**Source**: [adapters.ts](../../../../../../Hoshino-Backend/src/utils/aiProviders/adapters.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 422
- **Symbols**: 6

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `AdapterTargetConfig` | `interface` | [L13-L19](../../../../../../Hoshino-Backend/src/utils/aiProviders/adapters.ts#L13-L19) | `export interface AdapterTargetConfig {` |
| `normalizeBaseUrl` | `function` | [L21-L23](../../../../../../Hoshino-Backend/src/utils/aiProviders/adapters.ts#L21-L23) | `function normalizeBaseUrl(raw: string): string {` |
| `validateProviderBaseUrl` | `function` | [L29-L55](../../../../../../Hoshino-Backend/src/utils/aiProviders/adapters.ts#L29-L55) | Validates provider base URL against SSRF rules. Loopback / private LAN URLs are allowed ONLY for 'local_llm' or explicit 'allowPrivateUrl: true'. |
| `buildOpenAiCompatEndpoint` | `function` | [L57-L63](../../../../../../Hoshino-Backend/src/utils/aiProviders/adapters.ts#L57-L63) | `function buildOpenAiCompatEndpoint(baseUrl: string, suffix: string): string {` |
| `fetchModelsFromProvider` | `function` | [L68-L203](../../../../../../Hoshino-Backend/src/utils/aiProviders/adapters.ts#L68-L203) | Fetches live model catalog entries from Gemini, Anthropic, or any OpenAI-compatible provider. |
| `executeProviderCompletion` | `function` | [L208-L421](../../../../../../Hoshino-Backend/src/utils/aiProviders/adapters.ts#L208-L421) | Executes a normalized text chat completion against Gemini, Anthropic, or any OpenAI-compatible API. |
