---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/repositories/aiConfig.repository.ts`

**Source**: [aiConfig.repository.ts](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 469
- **Symbols**: 12

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `parseJsonArray` | `function` | [L17-L28](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L17-L28) | `function parseJsonArray<T>(raw: unknown): T[] {` |
| `parseJsonObject` | `function` | [L30-L41](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L30-L41) | `function parseJsonObject<T>(raw: unknown): T \| null {` |
| `mapProviderRow` | `function` | [L43-L75](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L43-L75) | `function mapProviderRow(r: Record<string, unknown>): AiProviderRecord {` |
| `ResolvedProviderCredential` | `interface` | [L77-L81](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L77-L81) | `export interface ResolvedProviderCredential {` |
| `AiConfigRepository` | `class` | [L87-L466](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L87-L466) | Owns all PostgreSQL/PGlite persistence for the multi-provider AI API key vault and per-capability model routing settings. |
| `AiConfigRepository.constructor` | `method` | [L90-L90](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L90-L90) | `private constructor() {}` |
| `AiConfigRepository.getInstance` | `method` | [L92-L97](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L92-L97) | `public static getInstance(): AiConfigRepository {` |
| `AiConfigRepository.resolveCredential` | `method` | [L102-L121](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L102-L121) | Resolves plaintext credential at runtime ('DB encrypted' -> '.env' fallback). |
| `AiConfigRepository.toPublicView` | `method` | [L126-L163](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L126-L163) | Converts an internal record into a secret-safe view for Web Console responses. |
| `AiConfigRepository.listProviders` | `method` | [L168-L216](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L168-L216) | Lists all providers (merging built-in defaults seamlessly even on a fresh database). |
| `AiConfigRepository.getProviderById` | `method` | [L218-L221](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L218-L221) | `public async getProviderById(id: string): Promise<AiProviderRecord \| null> {` |
| `AiConfigRepository.deleteProvider` | `method` | [L321-L329](../../../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts#L321-L329) | `public async deleteProvider(id: string): Promise<"deleted" \| "cleared"> {` |
