---
tags: [memory, backend, command, bluearchive, raid, boss]
aliases: [Raid Command, Total Assault Command, Grand Assault Command]
updated: 2026-12-09
---

# `raid` Command

> **Source Code**: [raid.ts](../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts) (704 lines)
> **Category**: [[Hoshino-Backend/commands/bluearchive/README|bluearchive]]

## Role & Architectural Scope
Runs Total Assault and Grand Assault boss encounters across 7 difficulty tiers (`normal` through `torment`), computes terrain/armor/survivability combat outcomes using Sensei's active squad, awards Credits and smart material drops, maintains the raid leaderboard, and exports shared boss metadata helpers reused by [[Hoshino-Backend/commands/bluearchive/weeklyboss|weeklyboss]].

## Command Metadata (`ICommand`)
- **Names / Triggers**: `["raid", "boss", "totalassault", "grandassault"]`
- **Category**: `"bluearchive"`
- **Usage**:
  - `["raid", "raid attack [boss] [normal|hard|veryhard|hardcore|extreme|insane|torment]", "raid rank", "raid list", "raid binah"]`
- **Flags**: `textOnly: true`

## Exports & Interfaces
- `export interface SchaleRaidBoss` — Typed representation of SchaleDB Raid boss metadata (armor, terrain affinities, image assets, and encounter properties).
- `export async function getRaidBosses(): Promise<SchaleRaidBoss[]>` — Fetches and caches raid boss definitions from SchaleDB.
- `export function getRecommendedCounter(armorType: string): string` — Returns the advantageous attack bullet type for the boss's defense armor.
- `export function getActiveWeeklyBoss(bosses: SchaleRaidBoss[]): SchaleRaidBoss` — Deterministically selects the active weekly featured boss from the boss pool.
- `export function generateSmartMaterialDrops(squadStudents, multiplier)` — Generates progression materials tailored to the deployed squad members' tactical categories and drop multiplier.
- `export default command: ICommand` — Command definition implementing [[Hoshino-Backend/types/command|ICommand]].

## Internal Constants & Helpers
- `RAID_DIFFICULTIES`: Tier configuration table scaling from `normal` (`Lv10` / `35k HP`) through `torment` (`Lv90` / `3.2M HP`).
- `rawDmgWithVariance(...)`: Applies combat damage roll variance.

## Execution Logic (`execute(ctx)`)
1. **`rank` / `leaderboard` / `top`**: Queries and formats the Raid leaderboard rankings.
2. **`list` / `bosses` / `all`**: Lists all available SchaleDB Raid bosses and counters.
3. **`attack` / `fight` / `battle` / `start`**:
   - Consumes a `raid` ticket via `gachaRepository.consumeTicket()`.
   - Resolves Sensei's deployed squad via `resolveSenseiSquad()` from [[Hoshino-Backend/commands/bluearchive/upgrade|upgrade]].
   - Simulates damage incorporating armor multiplier, terrain affinity, Insane+ survivability checks, `specialAtkSupport`, and `specialHealSupport`.
   - Grants Credit rewards plus `generateSmartMaterialDrops(squadStudents, multiplier)` and persists stats via `gachaRepository.recordRaidBattle()`.
4. **Empty args**: Displays Raid HQ overview with current active weekly boss and Sensei ticket status.
5. **`<boss>` query**: Displays detailed boss counter guide and fetches boss portrait via `fetchSchaleImageBuffer(getRaidBossImageUrls(...))`.

## Error Handling & Edge Cases
   - Rejects `attack` execution when Sensei lacks an available `raid` ticket via `sendCommandMenu()` (`flowKey: "raid_menu"`) offering `.weeklyboss` and `.raid rank` quick actions or classic text fallback.
   - Empty-arg Total Assault HQ dashboard routes through `sendCommandMenu()` (`flowKey: "raid_menu"`) attaching boss artwork, attack shortcuts (`normal` / `extreme`), and leaderboard navigation.
- Falls back gracefully if boss portrait fetching returns no buffer.
