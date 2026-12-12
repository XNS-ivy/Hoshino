---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/utils/schaledb.ts`

**Source**: [schaledb.ts](../../../../../Hoshino-Backend/src/utils/schaledb.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 1131
- **Symbols**: 31

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `SchaleStudentSkillEntry` | `interface` | [L7-L12](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L7-L12) | `export interface SchaleStudentSkillEntry {` |
| `SchaleStudent` | `interface` | [L14-L83](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L14-L83) | `export interface SchaleStudent {` |
| `SchaleItem` | `interface` | [L85-L95](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L85-L95) | `export interface SchaleItem {` |
| `SchaleEquipment` | `interface` | [L97-L110](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L97-L110) | `export interface SchaleEquipment {` |
| `GachaPullItem` | `interface` | [L112-L117](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L112-L117) | `export interface GachaPullItem {` |
| `ensureCacheDir` | `function` | [L126-L130](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L126-L130) | `function ensureCacheDir() {` |
| `getSchaleStudents` | `function` | [L135-L200](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L135-L200) | Fetches and caches all Blue Archive students with persistent local disk storage. |
| `getStudentMatchScore` | `function` | [L217-L323](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L217-L323) | Calculates a match relevance score between a student and a search query. Higher scores indicate a more precise match: - 10000: Exact match on full name - 9800: Exact match on cleaned name (ignoring punctuation/parentheses/quotes) - 8500: Exact match on base na |
| `searchSchaleStudent` | `function` | [L328-L367](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L328-L367) | Searches students by Name, DevName, or ID with intelligent relevance scoring. |
| `getStudentImageUrl` | `function` | [L372-L377](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L372-L377) | Gets student high-resolution image URL from SchaleDB. |
| `GachaExecutionResult` | `interface` | [L379-L384](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L379-L384) | `export interface GachaExecutionResult {` |
| `GachaRatesConfig` | `interface` | [L386-L390](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L386-L390) | `export interface GachaRatesConfig {` |
| `executeGachaPull` | `function` | [L397-L474](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L397-L474) | Simulates a Blue Archive Recruitment Gacha pull. Default official rates: 3★ = 3.0%, 2★ = 18.5%, 1★ = 78.5%. On a 10-pull, slot #10 is guaranteed 2★ or 3★. |
| `formatBulletType` | `function` | [L481-L494](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L481-L494) | Formats Bullet / Attack type into rich emoji format. |
| `formatArmorType` | `function` | [L499-L512](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L499-L512) | Formats Armor / Defense type into rich emoji format. |
| `formatSquadType` | `function` | [L517-L519](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L517-L519) | Formats Squad Type (Main / Striker or Support / Special). |
| `getSchaleItems` | `function` | [L533-L591](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L533-L591) | Fetches and caches all SchaleDB items (Skill Blu-rays, Tech Notes, Oopart Artifacts, Activity Reports). |
| `getSchaleItemById` | `function` | [L600-L605](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L600-L605) | Looks up a specific SchaleDB material or item by ID. |
| `getSchaleEquipment` | `function` | [L610-L662](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L610-L662) | Fetches and caches all SchaleDB equipment definitions (Hat, Gloves, Shoes, Bag, Badge, Hairpin, Amulet, Watch, Necklace T1-T9). |
| `getEquipmentByCategoryAndTier` | `function` | [L671-L680](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L671-L680) | Finds the exact SchaleDB equipment piece by category (e.g. "Hat") and tier (1..9). |
| `MaterialRequirement` | `interface` | [L682-L688](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L682-L688) | `export interface MaterialRequirement {` |
| `getSkillUpgradeRecipe` | `function` | [L693-L703](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L693-L703) | Resolves the exact SchaleDB material requirements for upgrading a student's EX Skill (Lv 1 -> 5) or Basic/Passive/Sub Skill (Lv 1 -> 10). |
| `StudentProgressionState` | `interface` | [L785-L797](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L785-L797) | `export interface StudentProgressionState {` |
| `ComputedCombatStats` | `interface` | [L799-L813](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L799-L813) | `export interface ComputedCombatStats {` |
| `calculateStudentCombatStats` | `function` | [L819-L821](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L819-L821) | Calculates a student's authentic combat stats and Combat Power based on SchaleDB Lv1-Lv100 growth curves, Star Grade liberation (1★-5★), Unique Weapon (UE), Skill Levels, Equipment Tiers (T1-T9), and Bond Rank. |
| `calculateArmorMultiplier` | `function` | [L949-L952](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L949-L952) | Blue Archive Official Type Affinity Matrix (BulletType vs ArmorType): - Weak (Effective): 2.0x - Normal: 1.0x - Resisted: 0.5x |
| `calculateTerrainMultiplier` | `function` | [L990-L993](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L990-L993) | Calculates Terrain Mood Adaptation multiplier (D=0.8x, C=0.9x, B=1.0x, A=1.1x, S=1.2x, SS=1.3x). |
| `getRaidBossImageUrls` | `function` | [L1018-L1022](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L1018-L1022) | Returns verified SchaleDB Raid Boss image URLs in priority order ('Boss_Portrait_${DevName}_Lobby.png', 'Icon_${DevName}.png'). |
| `fetchSchaleImageBuffer` | `function` | [L1040-L1073](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L1040-L1073) | Safely fetches an image from SchaleDB, verifying that 'Content-Type' is strictly 'image/*' (preventing SchaleDB's SPA HTML 200 OK fallback from being treated as an image) and normalizing WebP/PNG buffers to a clean PNG Buffer via 'sharp' so WhatsApp never rend |
| `SchaleRaidBossInfo` | `interface` | [L1075-L1086](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L1075-L1086) | `export interface SchaleRaidBossInfo {` |
| `getSchaleRaids` | `function` | [L1094-L1096](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L1094-L1096) | Loads all Total Assault Raid Boss definitions from local 'data/schaledb/raids.json' (or fetches from SchaleDB). |
