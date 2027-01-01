---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/services/aiRouter.ts`

**Source**: [aiRouter.ts](../../../../../Hoshino-Backend/src/services/aiRouter.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 191
- **Symbols**: 6

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `isCoolingDown` | `function` | [L15-L23](../../../../../Hoshino-Backend/src/services/aiRouter.ts#L15-L23) | `function isCoolingDown(key: string): boolean {` |
| `markCooldown` | `function` | [L25-L33](../../../../../Hoshino-Backend/src/services/aiRouter.ts#L25-L33) | `function markCooldown(key: string, errMsg: string): void {` |
| `resolveEffectiveBaseUrl` | `function` | [L38-L48](../../../../../Hoshino-Backend/src/services/aiRouter.ts#L38-L48) | Resolves the effective base URL for a provider record (respecting 'LOCAL_LLM_URL' for Android). |
| `resolveActiveGeminiApiKey` | `function` | [L53-L64](../../../../../Hoshino-Backend/src/services/aiRouter.ts#L53-L64) | Resolves the active Gemini API key dynamically ('DB vault' -> '.env' fallback). |
| `resolveCandidateChain` | `function` | [L69-L71](../../../../../Hoshino-Backend/src/services/aiRouter.ts#L69-L71) | Builds the ordered list of candidate '(provider, model)' targets for a capability. |
| `completeWithAiRouter` | `function` | [L143-L190](../../../../../Hoshino-Backend/src/services/aiRouter.ts#L143-L190) | Executes a text completion across the configured multi-provider failover chain. |
