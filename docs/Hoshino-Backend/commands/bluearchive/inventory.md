---
tags: [memory, backend, command, bluearchive, inventory]
aliases: [Inventory Command, Bag Command, Materials Command]
updated: 2026-12-01
---

# `inventory` Command

> **Source Code**: [inventory.ts](../../../../Hoshino-Backend/src/commands/bluearchive/inventory.ts) (108 lines)
> **Category**: [[Hoshino-Backend/commands/bluearchive/README|bluearchive]]

## Role & Architectural Scope
Refreshes daily Raid/Bounty tickets and renders Sensei's progression materials organized into Blue Archive item categories.

## Command Metadata (`ICommand`)
- **Names / Triggers**: `["inventory", "bag", "materials"]`
- **Category**: `"bluearchive"`
- **Usage**: `["inventory", "bag", "materials"]`
- **Flags**: `textOnly: true`

## Exports & Interfaces
- Default export: `command: ICommand` (implements [[Hoshino-Backend/types/command|ICommand]]).

## Execution Logic (`execute(ctx)`)
1. Resolves canonical Sensei identity via `resolveCanonicalSensei(ctx)` from [[Hoshino-Backend/commands/bluearchive/upgrade|upgrade]].
2. Calls `gachaRepository.refreshTicketsIfNeeded()` to ensure daily Raid/Bounty tickets are up to date before display.
3. Fetches item stacks via `gachaRepository.getInventory()`.
4. Groups and formats items into five buckets:
   - `CharacterExpGrowth` — Activity Reports
   - `CDItem` — Tactical Training Blu-rays
   - `BookItem` — Tech Notes
   - `Artifact` — Ooparts
   - `Equipment` / other blueprints — Gear Blueprints & Boxes
5. Replies with the structured bag summary and active ticket counts.

## Error Handling & Edge Cases
- Handles empty material buckets cleanly so newly created Sensei accounts see clear status text without errors.
