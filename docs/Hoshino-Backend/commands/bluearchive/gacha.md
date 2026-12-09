---
tags: [memory, backend, command, bluearchive, gacha]
aliases: [Gacha Command, Pull Command]
updated: 2026-12-09
---

# `gacha` Command

> **Source Code**: [gacha.ts](../../../../Hoshino-Backend/src/commands/bluearchive/gacha.ts) (134 lines)
> **Category**: [[Hoshino-Backend/commands/bluearchive/README|bluearchive]]

## Role & Architectural Scope
Executes 1x or 10x Blue Archive student recruitment pulls using dynamic banner rates and costs configured per agent, persists recruited students/duplicates, and attaches HD student artwork when a 3★ student is obtained.

## Command Metadata (`ICommand`)
- **Names / Triggers**: `["gacha", "pull"]`
- **Category**: `"bluearchive"`
- **Usage**: `["gacha", "gacha 10", "gacha 1"]`
- **Flags**: `textOnly: true`

## Exports & Interfaces
- Default export: `command: ICommand` (implements [[Hoshino-Backend/types/command|ICommand]]).

## Execution Logic (`execute(ctx)`)
1. Resolves canonical Sensei identity via `resolveCanonicalSensei(ctx)`.
2. Determines `pullCount`: defaults to `10`; switches to `1` if first argument matches `"1"`, `"single"`, or `"one"`.
3. Loads agent Blue Archive economy configuration via `getBlueArchiveSettings()` (`gachaSingleCost`, `gachaTenCost`, `star3Rate`, `star2Rate`, `star1Rate`).
4. Deducts Pyroxene cost and checks Spark eligibility via `gachaRepository.processGachaPull()`.
5. Rolls student recruitment via `executeGachaPull(pullCount, false, undefined, { star3Rate, star2Rate, star1Rate })` from [[Hoshino-Backend/utils/schaledb|SchaleDB Utility]].
6. Persists each obtained student (or duplicate Eleph) via `gachaRepository.saveStudent()` from [[Hoshino-Backend/repositories/gacha.repository|Gacha Repository]].
7. **Delivery & Interactive Quick Actions (`sendCommandMenu`)**:
   - Filters `threeStars` results; if `threeStars.length > 0`, fetches the first 3★ student's HD image via `fetchSchaleImageBuffer([collection, portrait])` and dispatches via `sendCommandMenu()` (`trackPanel: false`, `cleanupPreviousOnReplace: false` so pulled 3★ results are preserved cleanly) with `Pull 10x`, `Pull 1x`, and `.mystudent` quick buttons or classic `{ image, caption }` / text Legacy output.
   - Insufficient Pyroxenes errors also route through `sendCommandMenu()` (`flowKey: "gacha_nav"`) with quick `.daily`, `.eleph`, and `.mystudent` actions.

## Error Handling & Edge Cases
- Aborts pull before calling `executeGachaPull` if `processGachaPull()` reports insufficient Pyroxenes.
- Gracefully falls back to text summary if SchaleDB artwork fetch returns `null`.
