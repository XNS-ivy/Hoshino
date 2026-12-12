---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/repositories/database.repository.ts`

**Source**: [database.repository.ts](../../../../../Hoshino-Backend/src/repositories/database.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 487
- **Symbols**: 12

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `DatabaseSettings` | `interface` | [L32-L44](../../../../../Hoshino-Backend/src/repositories/database.repository.ts#L32-L44) | `export interface DatabaseSettings {` |
| `TableStat` | `interface` | [L46-L54](../../../../../Hoshino-Backend/src/repositories/database.repository.ts#L46-L54) | `export interface TableStat {` |
| `DatabaseStats` | `interface` | [L56-L67](../../../../../Hoshino-Backend/src/repositories/database.repository.ts#L56-L67) | `export interface DatabaseStats {` |
| `PruneOptions` | `interface` | [L69-L73](../../../../../Hoshino-Backend/src/repositories/database.repository.ts#L69-L73) | `export interface PruneOptions {` |
| `PruneResult` | `interface` | [L75-L80](../../../../../Hoshino-Backend/src/repositories/database.repository.ts#L75-L80) | `export interface PruneResult {` |
| `DatabaseRepository` | `class` | [L82-L484](../../../../../Hoshino-Backend/src/repositories/database.repository.ts#L82-L484) | `export class DatabaseRepository {` |
| `DatabaseRepository.constructor` | `method` | [L85-L85](../../../../../Hoshino-Backend/src/repositories/database.repository.ts#L85-L85) | `private constructor() {}` |
| `DatabaseRepository.getInstance` | `method` | [L87-L92](../../../../../Hoshino-Backend/src/repositories/database.repository.ts#L87-L92) | `public static getInstance(): DatabaseRepository {` |
| `DatabaseRepository.ensureTable` | `method` | [L97-L142](../../../../../Hoshino-Backend/src/repositories/database.repository.ts#L97-L142) | Ensures public.database_settings table exists. |
| `DatabaseRepository.getSettings` | `method` | [L147-L212](../../../../../Hoshino-Backend/src/repositories/database.repository.ts#L147-L212) | Retrieves current database retention settings. |
| `DatabaseRepository.getDatabaseStats` | `method` | [L265-L334](../../../../../Hoshino-Backend/src/repositories/database.repository.ts#L265-L334) | Computes detailed database sizing, table storage, and row counts. |
| `DatabaseRepository.pruneMessages` | `method` | [L339-L339](../../../../../Hoshino-Backend/src/repositories/database.repository.ts#L339-L339) | Prunes old messages, removes base64 media bloat, and enforces per-chat history caps. |
