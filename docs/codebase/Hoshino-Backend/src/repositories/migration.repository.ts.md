---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/repositories/migration.repository.ts`

**Source**: [migration.repository.ts](../../../../../Hoshino-Backend/src/repositories/migration.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 634
- **Symbols**: 10

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `MigrationConflictMode` | `type` | [L5-L12](../../../../../Hoshino-Backend/src/repositories/migration.repository.ts#L5-L12) | `export type MigrationConflictMode = "overwrite" \| "merge"` |
| `MigrationTransferMode` | `type` | [L6-L12](../../../../../Hoshino-Backend/src/repositories/migration.repository.ts#L6-L12) | `export type MigrationTransferMode = "copy" \| "move"` |
| `MigrationCategories` | `interface` | [L8-L12](../../../../../Hoshino-Backend/src/repositories/migration.repository.ts#L8-L12) | `export interface MigrationCategories {` |
| `MigrationCategoryCounts` | `interface` | [L14-L40](../../../../../Hoshino-Backend/src/repositories/migration.repository.ts#L14-L40) | `export interface MigrationCategoryCounts {` |
| `MigrationPreview` | `interface` | [L42-L55](../../../../../Hoshino-Backend/src/repositories/migration.repository.ts#L42-L55) | `export interface MigrationPreview {` |
| `MigrateAgentOptions` | `interface` | [L57-L63](../../../../../Hoshino-Backend/src/repositories/migration.repository.ts#L57-L63) | `export interface MigrateAgentOptions {` |
| `MigrateAgentResult` | `interface` | [L65-L74](../../../../../Hoshino-Backend/src/repositories/migration.repository.ts#L65-L74) | `export interface MigrateAgentResult {` |
| `MigrationRepository` | `class` | [L76-L631](../../../../../Hoshino-Backend/src/repositories/migration.repository.ts#L76-L631) | `export class MigrationRepository {` |
| `MigrationRepository.constructor` | `method` | [L79-L79](../../../../../Hoshino-Backend/src/repositories/migration.repository.ts#L79-L79) | `private constructor() {}` |
| `MigrationRepository.getInstance` | `method` | [L81-L86](../../../../../Hoshino-Backend/src/repositories/migration.repository.ts#L81-L86) | `public static getInstance(): MigrationRepository {` |
