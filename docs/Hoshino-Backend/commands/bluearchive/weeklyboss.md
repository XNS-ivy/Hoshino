---
tags: [memory, backend, command, bluearchive, weeklyboss, bounty]
aliases: [WeeklyBoss Command, Bounty Command]
updated: 2026-12-01
---

# `weeklyboss` Command

> **Source Code**: [weeklyboss.ts](../../../../Hoshino-Backend/src/commands/bluearchive/weeklyboss.ts) (158 lines)
> **Category**: [[Hoshino-Backend/commands/bluearchive/README|bluearchive]]

## Role & Architectural Scope
Runs Bounty / Weekly rotating boss encounters using `bounty` tickets, awarding scaled Credits, `+150` Pyroxenes, and squad-tailored material drops.

## Command Metadata (`ICommand`)
- **Names / Triggers**: `["weeklyboss", "bounty"]`
- **Category**: `"bluearchive"`
- **Usage**: `["weeklyboss", "weeklyboss [boss]", "bounty"]`
- **Flags**: `textOnly: true`

## Exports & Interfaces
- Default export: `command: ICommand` (implements [[Hoshino-Backend/types/command|ICommand]]).

## Execution Logic (`execute(ctx)`)
1. Resolves canonical Sensei identity and consumes a `bounty` ticket via `gachaRepository.consumeTicket()`.
2. Loads boss pool via `getRaidBosses()` from [[Hoshino-Backend/commands/bluearchive/raid|raid]]:
   - Selects explicitly named `[boss]` if supplied, otherwise selects the next rotating boss after the active weekly raid boss (`bosses[(idx + 1) % len]`).
3. Resolves Sensei squad via `resolveSenseiSquad()`.
4. Simulates damage output per deployed student (`atk * 4.5 * exMult * skillMult * armor * terrain`).
5. Computes scaled rewards: `tierMult = clamp(2..8, floor(CP / 8000) + 2)`, awarding `180000 * tierMult` Credits, `150` Pyroxenes, and `generateSmartMaterialDrops(allDeployed, tierMult)`.
6. Replies with boss portrait image and per-unit combat breakdown.

## Error Handling & Edge Cases
- Aborts cleanly before combat simulation when no `bounty` tickets remain.
- Gracefully handles missing boss portrait buffer by sending text breakdown alone.
