---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/utils/aiProviders/catalog.ts`

**Source**: [catalog.ts](../../../../../../Hoshino-Backend/src/utils/aiProviders/catalog.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 177
- **Symbols**: 5

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `BuiltInProviderSpec` | `interface` | [L3-L14](../../../../../../Hoshino-Backend/src/utils/aiProviders/catalog.ts#L3-L14) | `export interface BuiltInProviderSpec {` |
| `BUILTIN_AI_PROVIDERS` | `export` | [L16-L28](../../../../../../Hoshino-Backend/src/utils/aiProviders/catalog.ts#L16-L28) | `export const BUILTIN_AI_PROVIDERS: readonly BuiltInProviderSpec[] = [` |
| `getBuiltInProviderSpec` | `function` | [L103-L107](../../../../../../Hoshino-Backend/src/utils/aiProviders/catalog.ts#L103-L107) | `export function getBuiltInProviderSpec(` |
| `inferModelCapabilities` | `function` | [L112-L146](../../../../../../Hoshino-Backend/src/utils/aiProviders/catalog.ts#L112-L146) | Infers multimodal and reasoning capabilities from model IDs when provider APIs omit explicit flags. |
| `ANTHROPIC_FALLBACK_MODELS` | `export` | [L151-L159](../../../../../../Hoshino-Backend/src/utils/aiProviders/catalog.ts#L151-L159) | Fallback static Anthropic catalog used if a proxy/key lacks '/v1/models' list permission. |
