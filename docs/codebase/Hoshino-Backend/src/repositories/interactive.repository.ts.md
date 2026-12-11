---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/repositories/interactive.repository.ts`

**Source**: [interactive.repository.ts](../../../../../Hoshino-Backend/src/repositories/interactive.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 252
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `InteractiveKind` | `type` | [L10-L23](../../../../../Hoshino-Backend/src/repositories/interactive.repository.ts#L10-L23) | `export type InteractiveKind = "poll" \| "event"` |
| `InteractiveRecord` | `interface` | [L12-L23](../../../../../Hoshino-Backend/src/repositories/interactive.repository.ts#L12-L23) | `export interface InteractiveRecord {` |
| `reviveWithBufferJson` | `function` | [L25-L33](../../../../../Hoshino-Backend/src/repositories/interactive.repository.ts#L25-L33) | `function reviveWithBufferJson<T>(raw: unknown, fallback: T): T {` |
| `InteractiveRepository` | `class` | [L35-L249](../../../../../Hoshino-Backend/src/repositories/interactive.repository.ts#L35-L249) | `export class InteractiveRepository {` |
| `InteractiveRepository.constructor` | `method` | [L38-L38](../../../../../Hoshino-Backend/src/repositories/interactive.repository.ts#L38-L38) | `private constructor() {}` |
| `InteractiveRepository.getInstance` | `method` | [L40-L45](../../../../../Hoshino-Backend/src/repositories/interactive.repository.ts#L40-L45) | `public static getInstance(): InteractiveRepository {` |
| `InteractiveRepository.mapRow` | `method` | [L233-L248](../../../../../Hoshino-Backend/src/repositories/interactive.repository.ts#L233-L248) | `private mapRow(row: Record<string, unknown>): InteractiveRecord {` |
