---
tags: [memory, backend, repositories, gacha, bluearchive, raid, pvp]
aliases: [GachaRepository, gachaRepository, AgentBlueArchiveSettings, SenseiProfile]
updated: 2026-12-01
---

# 🎲 Gacha, Progression, Raid & PvP Repository (`gacha.repository.ts`)

**Source Code**: [Hoshino-Backend/src/repositories/gacha.repository.ts](../../../Hoshino-Backend/src/repositories/gacha.repository.ts)

> [!NOTE]
> Core PostgreSQL data-access singleton powering the **Blue Archive** game loop: per-agent gacha & economy configuration, cross-identity (`@lid` ↔ `@s.whatsapp.net`) self-healing Sensei profile resolution, daily rewards, gacha pulls, spark pity, Eleph conversion, SchaleDB inventory/material consumption, RPG student progression, squad formations, Total Assault Raids, and PvP Duel settlement.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/services/analytics|analytics]], [[Hoshino-Backend/utils/db|sql (`utils/db.ts`)]]
- **External**: `node-cache`

---

## 📦 Exported Constants & Interfaces

### Constants
- `DEFAULT_BLUEARCHIVE_SETTINGS`: Official default rates (`gacha3StarRate: 3.0`, `gacha2StarRate: 18.5`, `gacha1StarRate: 78.5`), pull costs (`120`/`1200`), `sparkCost: 200`, daily rewards (`1200` Pyroxenes, `250000` Credits, reset hour `6` WIB, `3` Raid + `3` Bounty tickets), duel limits (`duelEnabled: true`, `min: 10`, `max: 5000000`, `fee: 0`), and multipliers (`1.0`).
- `ELEPH_CONFIG`: `{ ELEPH_PER_DUPLICATE: { 1: 1, 2: 2, 3: 3, 4: 3, 5: 3 }, PYROXENES_PER_ELEPH: 1 }`.

### Interfaces
- **`AgentBlueArchiveSettings`**: Per-agent configurable gacha rates, costs, daily payouts, ticket caps, duel constraints, bond multipliers, and timestamps (`agent_bluearchive_settings`).
- **`SenseiProfile`**: `agentId`, `userJid`, `pyroxenes` (init `1200`), `credits` (init `500000`), `sparkPoints`, `totalPulls`, `lastDaily`, `raidTickets`, `bountyTickets`, `lastTicketReset`, `pvpWins`, `pvpLosses`, `squadStrikers: number[]`, `squadSpecials: number[]`, `createdAt`, `updatedAt`.
- **`SenseiStudentItem`**: `agentId`, `userJid`, `studentId`, `studentName`, `starGrade`, `count`, `level`, `exp`, `exSkillLevel`, `normalSkillLevel`, `passiveSkillLevel`, `subSkillLevel`, `equipSlot1Tier`, `equipSlot2Tier`, `equipSlot3Tier`, `weaponStar`, `firstObtainedAt`.
- **`SenseiInventoryItem`**: `agentId`, `userJid`, `itemId`, `itemName`, `category`, `rarity`, `count`, `updatedAt`.
- **`SenseiRaidRecord`**: `agentId`, `userJid`, `bossId`, `bossName`, `difficulty`, `bestScore`, `totalDamage`, `clears`, `updatedAt`.
- **`ElephSummaryItem` / `ElephSummary` / `ClaimElephResult`**: Duplicate conversion breakdown per rarity (`threeStar`, `twoStar`, `oneStar`) and claimed Pyroxene yields (`reason?: "NO_DUPLICATES" | "NO_MATCHING_DUPLICATES"`).

---

## 🛠️ Class Methods (`GachaRepository` / `gachaRepository`)

### Economy Settings (`agent_bluearchive_settings`)
- **`getBlueArchiveSettings(agentId: string): Promise<AgentBlueArchiveSettings>`**: Cached via `NodeCache` (60s TTL); falls back to `DEFAULT_BLUEARCHIVE_SETTINGS`.
- **`updateBlueArchiveSettings(agentId: string, partial: Partial<AgentBlueArchiveSettings>): Promise<AgentBlueArchiveSettings>`**: Merges with current settings, upserts row, invalidates cache, and returns fresh record.
- **`resetBlueArchiveSettings(agentId: string): Promise<AgentBlueArchiveSettings>`**: Deletes override row, clears cache, and returns defaults.

### JID Normalization & Self-Healing Identity Merge
- **`normalizeJid(jid: string): string`**: Strips `@` / `:device`, converts `08...` -> `62...`, defaults bare digits to `@s.whatsapp.net`.
- **`resolveUserJid(agentId: string, inputJid: string | string[]): Promise<string>`**: Filters out `@g.us`/`@broadcast`/`@newsletter`, expands digit variants across `@s.whatsapp.net` and `@lid`, queries `sensei_students` & `sensei_profiles`, selects canonical owner (`student_count DESC`, `total_copies DESC`, `total_pulls DESC`, `@s.whatsapp.net` tiebreaker), and invokes `mergeSecondaryJidsIntoCanonical()` when split rows exist.
- **`private mergeSecondaryJidsIntoCanonical(...)`**: Consolidates split `@lid`/`@s.whatsapp.net` rows across `sensei_profiles`, `sensei_students`, `sensei_bonds`, `sensei_inventory`, and deletes stale `sensei_raid_records` & profiles.
- **`deduplicateProfiles(agentId?: string): Promise<void>`**: Scans profiles grouped by phone digits and merges duplicates (swallowing errors cleanly).

### Profiles, Daily Rewards & Tickets
- **`getOrCreateProfile(agentId: string, userJid: string): Promise<SenseiProfile>`**: Resolves canonical JID and upserts default row (`1200` Pyroxenes, `500000` Credits, `3` Raid/Bounty tickets).
- **`claimDaily(agentId: string, userJid: string)`**: Evaluates daily reset boundary (`dailyResetHour` WIB, `UTC+7`). Returns `{ success: false, remainingHours, remainingMinutes }` if already claimed; otherwise credits configured `dailyPyroxenes`, `dailyCredits`, refreshes tickets (`GREATEST`), grants `#11` Normal Activity Report (x10) & `#12` Advanced Activity Report (x5), and emits `ba_daily_claim` telemetry.
- **`refreshTicketsIfNeeded(agentId: string, userJid: string): Promise<SenseiProfile>`**: Restores at least 3 Raid & 3 Bounty tickets once past 06:00 WIB reset.

### Recruitment, Roster & Progression
- **`processGachaPull(agentId, userJid, cost, pullCount)`**: Checks `pyroxenes >= cost`, deducts cost, increments `spark_points` & `total_pulls`, tracks `ba_gacha_pull`.
- **`redeemSpark(agentId, userJid)`**: Requires `sparkPoints >= 200`, deducts 200 spark points, tracks `ba_spark_redeem`.
- **`saveStudent(agentId, userJid, studentId, studentName, starGrade)`**: Upserts into `sensei_students` incrementing `count`; returns `{ isNew: count === 1, count }`.
- **`getCollection(agentId, userJid): Promise<SenseiStudentItem[]>`**: Lists owned students sorted by `star_grade DESC, level DESC, count DESC, first_obtained_at ASC`.
- **`getOwnedStudent(agentId, userJid, studentId): Promise<SenseiStudentItem | null>`**: Single owned student lookup.
- **`getAllProfiles(agentId: string): Promise<SenseiProfile[]>`**: Runs `deduplicateProfiles(agentId)` and returns all profiles sorted by `pyroxenes DESC, total_pulls DESC`.
- **`setPyroxenes` / `addPyroxenes` / `addCredits` / `deleteProfile`**: Direct balance updates (clamped `>= 0`) and full player wipe across all 5 `sensei_*` tables.
- **`getInventory` / `addInventoryItems` / `consumeMaterialsAndCredits`**: Checks SchaleDB material counts and Credits before atomically deducting both; returns structured `{ missingItems, missingCredits }` on shortage.
- **`updateStudentProgression(agentId, userJid, studentId, updates)`**: Updates star grade, count, level, EX/Normal/Passive/Sub skill levels, Equipment T1-T9, or Unique Weapon star, emitting `ba_student_upgrade`.

### Squads, Raids, PvP & Eleph Economy
- **`setSquad(agentId, userJid, strikers, specials)`**: Persists up to 4 Striker IDs and 2 Special IDs (`::int[]`).
- **`consumeTicket(agentId, userJid, type: "raid" | "bounty")`**: Calls `refreshTicketsIfNeeded()` and decrements ticket atomically.
- **`recordRaidBattle(agentId, userJid, bossId, bossName, difficulty, score, damage, cleared)`**: Upserts `sensei_raid_records` preserving `GREATEST(best_score)` and accumulating `total_damage` & `clears`; tracks `ba_raid_battle`.
- **`getRaidLeaderboard(agentId, bossId?): Promise<SenseiRaidRecord[]>`**: Top 10 scores (`LIMIT 10`).
- **`settlePvpDuel(agentId, winnerJid, loserJid, betAmount, currency = "pyroxene")`**: Validates both balances (returning `reason: "INSUFFICIENT_BALANCE"` if short), transfers `betAmount`, increments `pvp_wins` / `pvp_losses`, and tracks `ba_pvp_duel`.
- **`getElephSummary` / `claimElephToPyroxenes(agentId, userJid, filter?)`**: Queries `sensei_students WHERE count > 1`, computes convertible Elephs (`count - 1` copies), resets `count = 1` on claimed students so base students remain safe, credits Pyroxenes, and emits `ba_eleph_claim`.
