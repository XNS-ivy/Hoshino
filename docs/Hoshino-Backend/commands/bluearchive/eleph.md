---
tags: [memory, backend, command, bluearchive, eleph]
aliases: [Eleph Command, Claim Eleph Command]
updated: 2026-12-01
---

# `eleph` Command

> **Source Code**: [eleph.ts](../../../../Hoshino-Backend/src/commands/bluearchive/eleph.ts) (200 lines)
> **Category**: [[Hoshino-Backend/commands/bluearchive/README|bluearchive]]

## Role & Architectural Scope
Displays Sensei's accumulated duplicate Eleph inventory and converts duplicate student shards into Pyroxenes according to `ELEPH_CONFIG` exchange rates.

## Command Metadata (`ICommand`)
- **Names / Triggers**: `["eleph", "claimeleph", "claim"]`
- **Category**: `"bluearchive"`
- **Usage**:
  - `["eleph", "claim eleph", "claim eleph 5", "claim eleph 4", "claim eleph 3", "claim eleph 2", "claim eleph 1", "claim eleph <student>"]`
- **Flags**: `textOnly: true`

## Exports & Interfaces
- Default export: `command: ICommand` (implements [[Hoshino-Backend/types/command|ICommand]]).

## Execution Logic (`execute(ctx)`)
1. Resolves canonical Sensei identity via `resolveCanonicalSensei(ctx)` from [[Hoshino-Backend/commands/bluearchive/upgrade|upgrade]].
2. Determines operating mode from triggered alias or arguments (`claimeleph`, `claim`, or `eleph claim` / `convert` / `tukar` / `all`):
   - **Conversion Mode**:
     - Parses optional filter argument: star rarity (`1`..`5`) or specific `studentNameOrId`.
     - Calls `gachaRepository.claimElephToPyroxenes()` from [[Hoshino-Backend/repositories/gacha.repository|Gacha Repository]] and replies with converted count and total Pyroxenes gained.
   - **Overview Mode** (default `eleph`):
     - Fetches current convertible Eleph summary via `gachaRepository.getElephSummary()`.
     - Formats inventory breakdown together with `ELEPH_CONFIG` exchange rates (`3★ -> 3`, `2★ -> 2`, `1★ -> 1`, where `1 Eleph = 1 Pyroxene`).

## Error Handling & Edge Cases
- Supports both `claim eleph ...` and `eleph claim ...` syntax uniformly.
- Handles zero-convertible-Eleph state cleanly without mutating player balance.
