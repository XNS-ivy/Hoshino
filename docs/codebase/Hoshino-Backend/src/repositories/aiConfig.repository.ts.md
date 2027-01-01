---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/repositories/aiConfig.repository.ts`

**Source**: [aiConfig.repository.ts](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 474
- **Symbols**: 12

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `parseJsonArray` | `function` | [L18-L29](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L18-L29) | `function parseJsonArray<T>(raw: unknown): T[] {` |
| `parseJsonObject` | `function` | [L31-L42](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L31-L42) | `function parseJsonObject<T>(raw: unknown): T \| null {` |
| `mapProviderRow` | `function` | [L44-L76](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L44-L76) | `function mapProviderRow(r: Record<string, unknown>): AiProviderRecord {` |
| `ResolvedProviderCredential` | `interface` | [L78-L82](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L78-L82) | `export interface ResolvedProviderCredential {` |
| `AiConfigRepository` | `class` | [L88-L471](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L88-L471) | Owns all PostgreSQL/PGlite persistence for the multi-provider AI API key vault and per-capability model routing settings. |
| `AiConfigRepository.constructor` | `method` | [L91-L91](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L91-L91) | `private constructor() {}` |
| `AiConfigRepository.getInstance` | `method` | [L93-L98](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L93-L98) | `public static getInstance(): AiConfigRepository {` |
| `AiConfigRepository.resolveCredential` | `method` | [L103-L122](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L103-L122) | Resolves plaintext credential at runtime ('DB encrypted' -> '.env' fallback). |
| `AiConfigRepository.toPublicView` | `method` | [L127-L164](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L127-L164) | Converts an internal record into a secret-safe view for Web Console responses. |
| `AiConfigRepository.listProviders` | `method` | [L169-L221](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L169-L221) | Lists all providers (merging built-in defaults seamlessly even on a fresh database). |
| `AiConfigRepository.getProviderById` | `method` | [L223-L226](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L223-L226) | `public async getProviderById(id: string): Promise<AiProviderRecord \| null> {` |
| `AiConfigRepository.deleteProvider` | `method` | [L326-L334](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L326-L334) | `public async deleteProvider(id: string): Promise<"deleted" \| "cleared"> {` |
