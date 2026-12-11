---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/repositories/productivity.repository.ts`

**Source**: [productivity.repository.ts](../../../../../Hoshino-Backend/src/repositories/productivity.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 364
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ReminderRecord` | `interface` | [L4-L14](../../../../../Hoshino-Backend/src/repositories/productivity.repository.ts#L4-L14) | `export interface ReminderRecord {` |
| `AfkRecord` | `interface` | [L16-L21](../../../../../Hoshino-Backend/src/repositories/productivity.repository.ts#L16-L21) | `export interface AfkRecord {` |
| `GroupNoteRecord` | `interface` | [L23-L31](../../../../../Hoshino-Backend/src/repositories/productivity.repository.ts#L23-L31) | `export interface GroupNoteRecord {` |
| `normalizeNoteKey` | `function` | [L36-L43](../../../../../Hoshino-Backend/src/repositories/productivity.repository.ts#L36-L43) | Normalizes a group note key into safe lowercase alphanumeric/hyphen slug (max 64 chars). |
| `ProductivityRepository` | `class` | [L45-L361](../../../../../Hoshino-Backend/src/repositories/productivity.repository.ts#L45-L361) | `export class ProductivityRepository {` |
| `ProductivityRepository.constructor` | `method` | [L48-L48](../../../../../Hoshino-Backend/src/repositories/productivity.repository.ts#L48-L48) | `private constructor() {}` |
| `ProductivityRepository.getInstance` | `method` | [L50-L55](../../../../../Hoshino-Backend/src/repositories/productivity.repository.ts#L50-L55) | `public static getInstance(): ProductivityRepository {` |
