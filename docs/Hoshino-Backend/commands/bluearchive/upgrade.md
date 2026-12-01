---
tags: [memory, backend, command, bluearchive, upgrade, helpers]
aliases: [Upgrade Command, Sensei Identity Helpers, Squad Resolver]
updated: 2026-12-01
---

# `upgrade` Command & Core Sensei Helpers

> **Source Code**: [upgrade.ts](../../../../Hoshino-Backend/src/commands/bluearchive/upgrade.ts) (874 lines)
> **Category**: [[Hoshino-Backend/commands/bluearchive/README|bluearchive]]

## Role & Architectural Scope
Handles complete Blue Archive student progression (`level`, `ex`, `skill`, `gear`, and `star`/`mystic`/`ue`) AND serves as the central shared identity/roster/squad helper module imported by almost every Blue Archive command (`resolveCanonicalSensei`, `findOwnedStudentByQuery`, `resolveSenseiSquad`).

## Command Metadata (`ICommand`)
- **Names / Triggers**: `["upgrade", "levelup", "skillup", "gearup", "mystic"]`
- **Category**: `"bluearchive"`
- **Usage**:
  - `["upgrade <student>", "upgrade <student> level [levels]", "upgrade <student> ex", "upgrade <student> skill [normal|passive|sub]", "upgrade <student> gear [1|2|3]", "upgrade <student> star"]`
- **Flags**: `textOnly: true`

## Exports & Interfaces

| Export | Signature | Role |
| :--- | :--- | :--- |
| `resolveCanonicalSensei` | `(ctx: CommandContext, rawTargetJids?: (string \| undefined \| null)[]) => Promise<{ canonicalJid: string; allIdentities: string[] }>` | Resolves multi-alias WhatsApp LID/PN identities to a canonical Sensei JID |
| `findOwnedStudentByQuery` | `(agentId: string, userJid: string, query: string) => Promise<{ owned: SenseiStudentItem; schale: SchaleStudent } \| null>` | Resolves a Sensei's owned student + SchaleDB metadata using anti-hijack matching |
| `resolveSenseiSquad` | `(agentId: string, userJid: string) => Promise<{ strikers: ...; specials: ...; totalCombatPower: number }>` | Builds custom or auto-best 4 Striker + 2 Special squad with computed combat power |
| `default` | `ICommand` | Upgrade command entry point implementing [[Hoshino-Backend/types/command|ICommand]] |

## Execution Logic (`execute(ctx)`)
1. Pre-selects action if invoked via specialized aliases (`levelup -> level`, `skillup -> ex`, `gearup -> gear`, `mystic -> star`) or parses trailing action keywords (`level|lv`, `ex`, `skill`, `gear|equip`, `star|mystic|ue`).
2. Resolves target student via `findOwnedStudentByQuery()`.
3. Executes progression branch:
   - **Action A (`level`)**: Level cap `90`; consumes Activity Reports (`#10` = 1 pt, `#11` = 2 pts, `#12` = 5 pts, `#13` = 10 pts) plus `levelsToGain * (8000 + level * 600)` Credits.
   - **Action B (`ex` | `skill [normal|passive|sub]`)**: Checks exact material recipe via `getSkillUpgradeRecipe()` (EX cap Lv `5`, Normal/Passive/Sub cap Lv `10`) and commits via `consumeMaterialsAndCredits()`.
   - **Action C (`gear [1|2|3]`)**: Upgrades equipment slot `1..3` from `T1..T9` using specific slot blueprint `#(9000 + slot*100 + tier)` or universal Box `#9000` (`max(2, targetTier * 2)` quantity) + `targetTier * 45000` Credits.
   - **Action D (`star` | `mystic` | `ue`)**: Liberates Mystic grade `1★..5★` (requires `targetStar===2?1 : targetStar===3?2 : targetStar===4?3 : 4` duplicates + `targetStar * 150000` Credits, unlocking UE `1★` upon reaching `5★`); once `5★`, upgrades Unique Weapon `UE 1★..3★` (`targetUe * 2` duplicates + `targetUe * 500000` Credits).
   - **Default Inspect Mode**: Displays computed combat stats (`calculateStudentCombatStats`), skill/gear summary, next EX/Normal recipes (`✅`/`❌` affordability), and collection artwork.

## Error Handling & Edge Cases
- Rejects upgrades at max caps (Lv `90`, EX `5`, Skill `10`, Gear `T9`, `UE 3★`).
- Never consumes materials if Credit balance check fails.
