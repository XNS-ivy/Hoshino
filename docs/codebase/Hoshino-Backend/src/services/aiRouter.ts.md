---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/services/aiRouter.ts`

**Source**: [aiRouter.ts](../../../../../Hoshino-Backend/src/services/aiRouter.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 220
- **Symbols**: 6

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `isCoolingDown` | `function` | [L16-L24](../../../../../Hoshino-Backend/src/services/aiRouter.ts#L16-L24) | `function isCoolingDown(key: string): boolean {` |
| `markCooldown` | `function` | [L26-L37](../../../../../Hoshino-Backend/src/services/aiRouter.ts#L26-L37) | `function markCooldown(key: string, errMsg: string): void {` |
| `resolveEffectiveBaseUrl` | `function` | [L42-L52](../../../../../Hoshino-Backend/src/services/aiRouter.ts#L42-L52) | Resolves the effective base URL for a provider record (respecting 'LOCAL_LLM_URL' for Android). |
| `resolveActiveGeminiApiKey` | `function` | [L57-L68](../../../../../Hoshino-Backend/src/services/aiRouter.ts#L57-L68) | Resolves the active Gemini API key dynamically ('DB vault' -> '.env' fallback). |
| `resolveCandidateChain` | `function` | [L73-L75](../../../../../Hoshino-Backend/src/services/aiRouter.ts#L73-L75) | Builds the ordered list of candidate '(provider, model)' targets for a capability. |
| `completeWithAiRouter` | `function` | [L172-L219](../../../../../Hoshino-Backend/src/services/aiRouter.ts#L172-L219) | Executes a text completion across the configured multi-provider failover chain. |
