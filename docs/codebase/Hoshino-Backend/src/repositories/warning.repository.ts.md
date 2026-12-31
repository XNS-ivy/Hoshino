---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-31
---

# `Hoshino-Backend/src/repositories/warning.repository.ts`

**Source**: [warning.repository.ts](../../../../../Hoshino-Backend/src/repositories/warning.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 163
- **Symbols**: 5

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `GroupWarningRecord` | `interface` | [L3-L10](../../../../../Hoshino-Backend/src/repositories/warning.repository.ts#L3-L10) | `export interface GroupWarningRecord {` |
| `normalizeReasons` | `function` | [L12-L27](../../../../../Hoshino-Backend/src/repositories/warning.repository.ts#L12-L27) | `function normalizeReasons(raw: unknown): string[] {` |
| `normalizeWarningRow` | `function` | [L29-L41](../../../../../Hoshino-Backend/src/repositories/warning.repository.ts#L29-L41) | `function normalizeWarningRow(row: Record<string, unknown>): GroupWarningRecord {` |
| `WarningRepository` | `class` | [L45-L160](../../../../../Hoshino-Backend/src/repositories/warning.repository.ts#L45-L160) | `export class WarningRepository {` |
| `warningRepository` | `export` | [L162-L163](../../../../../Hoshino-Backend/src/repositories/warning.repository.ts#L162-L163) | `export const warningRepository = new WarningRepository()` |
