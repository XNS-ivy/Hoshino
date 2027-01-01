---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/repositories/birthday.repository.ts`

**Source**: [birthday.repository.ts](../../../../../Hoshino-Backend/src/repositories/birthday.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 240
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `BirthdayClaimSource` | `type` | [L4-L10](../../../../../Hoshino-Backend/src/repositories/birthday.repository.ts#L4-L10) | `export type BirthdayClaimSource = "button" \| "command" \| "manual_wish"` |
| `EnabledBirthdayGroup` | `interface` | [L6-L10](../../../../../Hoshino-Backend/src/repositories/birthday.repository.ts#L6-L10) | `export interface EnabledBirthdayGroup {` |
| `OwnedBirthdayVariant` | `interface` | [L12-L16](../../../../../Hoshino-Backend/src/repositories/birthday.repository.ts#L12-L16) | `export interface OwnedBirthdayVariant {` |
| `BirthdayClaimAttemptResult` | `interface` | [L18-L22](../../../../../Hoshino-Backend/src/repositories/birthday.repository.ts#L18-L22) | `export interface BirthdayClaimAttemptResult {` |
| `BirthdayRepository` | `class` | [L28-L237](../../../../../Hoshino-Backend/src/repositories/birthday.repository.ts#L28-L237) | Owns all PostgreSQL persistence for student birthday announcement dispatch slots and atomic per-user daily birthday Pyroxene claims. |
| `BirthdayRepository.constructor` | `method` | [L31-L31](../../../../../Hoshino-Backend/src/repositories/birthday.repository.ts#L31-L31) | `private constructor() {}` |
| `BirthdayRepository.getInstance` | `method` | [L33-L38](../../../../../Hoshino-Backend/src/repositories/birthday.repository.ts#L33-L38) | `public static getInstance(): BirthdayRepository {` |
