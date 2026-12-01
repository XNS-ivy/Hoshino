---
tags: [memory, backend, command, bluearchive, spark]
aliases: [Spark Command]
updated: 2026-12-01
---

# `spark` Command

> **Source Code**: [spark.ts](../../../../Hoshino-Backend/src/commands/bluearchive/spark.ts) (80 lines)
> **Category**: [[Hoshino-Backend/commands/bluearchive/README|bluearchive]]

## Role & Architectural Scope
Allows Senseis to exchange accumulated Recruitment Spark Points (default threshold `200`, configurable via `baSettings.sparkCost`) for a guaranteed 3★ student summon.

## Command Metadata (`ICommand`)
- **Names / Triggers**: `["spark"]`
- **Category**: `"bluearchive"`
- **Usage**: `["spark"]`
- **Flags**: `textOnly: true`

## Exports & Interfaces
- Default export: `command: ICommand` (implements [[Hoshino-Backend/types/command|ICommand]]).

## Execution Logic (`execute(ctx)`)
1. Resolves canonical Sensei identity via `resolveCanonicalSensei(ctx)`.
2. Loads `baSettings` and Sensei profile; verifies `profile.sparkPoints >= (baSettings.sparkCost ?? 200)`.
3. Deducts spark points atomically via `gachaRepository.redeemSpark()` from [[Hoshino-Backend/repositories/gacha.repository|Gacha Repository]].
4. Rolls guaranteed 3★ student via `executeGachaPull(1, true)` from [[Hoshino-Backend/utils/schaledb|SchaleDB Utility]].
5. Persists the recruited student with `gachaRepository.saveStudent()`.
6. Fetches student HD artwork and replies with image + recruitment confirmation caption.

## Error Handling & Edge Cases
- Replies with current spark progress and required threshold (`baSettings.sparkCost ?? 200`) if Sensei has insufficient points.
