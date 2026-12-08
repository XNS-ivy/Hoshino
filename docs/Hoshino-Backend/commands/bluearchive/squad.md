---
tags: [memory, backend, command, bluearchive, squad, party]
aliases: [Squad Command, Party Command]
updated: 2026-12-01
---

# `squad` Command

> **Source Code**: [squad.ts](../../../../Hoshino-Backend/src/commands/bluearchive/squad.ts) (250 lines)
> **Category**: [[Hoshino-Backend/commands/bluearchive/README|bluearchive]]

## Role & Architectural Scope
Configures Sensei's tactical formation (up to 4 `Main` Strikers + 2 `Special` units) or resets custom overrides to auto-selected highest combat power units, and inspects combined squad stats.

## Command Metadata (`ICommand`)
- **Names / Triggers**: `["squad", "party"]`
- **Category**: `"bluearchive"`
- **Usage**:
  - `["squad", "squad set <student1>, <student2>...", "squad set <student1> <student2>...", "squad auto"]`
- **Flags**: `textOnly: true`

## Exports & Interfaces
- Default export: `command: ICommand` (implements [[Hoshino-Backend/types/command|ICommand]]).

## Execution Logic (`execute(ctx)`)
1. Resolves canonical Sensei identity via `resolveCanonicalSensei(ctx)`.
2. **`auto` / `reset` / `clear`**: Clears custom squad slots in `gachaRepository.setSquad()` so [[Hoshino-Backend/commands/bluearchive/upgrade#Exports & Interfaces|resolveSenseiSquad()]] falls back to auto-best formation.
3. **`set` (or direct unlisted args)**:
   - Supports delimiter-separated tokens (`[,|/;]`) or greedy 1..4-word n-gram phrase matching against Sensei's owned roster via `findOwnedStudentByQuery()` ([[Hoshino-Backend/commands/bluearchive/upgrade|upgrade]]).
   - Assigns up to 4 `Main` Striker slots and up to 2 `Special` slots.
   - Preserves the untouched half of the existing squad if only Strikers or only Specials were specified in the update.
   - Saves updated formation via `gachaRepository.setSquad()`.
4. **Default (no args)**: Resolves active squad via `resolveSenseiSquad()` and displays Striker/Special breakdown with stats, skill levels, gear tiers, bond rank, and `totalCombatPower`.

## Error Handling & Edge Cases
- Rejects duplicate student assignments and unowned student queries cleanly.
- Partial updates preserve the previously selected Strikers or Specials when only one role group is supplied.
