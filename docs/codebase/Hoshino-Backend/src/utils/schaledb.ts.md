---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/utils/schaledb.ts`

**Source**: [schaledb.ts](../../../../../Hoshino-Backend/src/utils/schaledb.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 1089
- **Symbols**: 31

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `SchaleStudentSkillEntry` | `interface` | [L6-L11](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L6-L11) | `export interface SchaleStudentSkillEntry {` |
| `SchaleStudent` | `interface` | [L13-L82](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L13-L82) | `export interface SchaleStudent {` |
| `SchaleItem` | `interface` | [L84-L94](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L84-L94) | `export interface SchaleItem {` |
| `SchaleEquipment` | `interface` | [L96-L109](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L96-L109) | `export interface SchaleEquipment {` |
| `GachaPullItem` | `interface` | [L111-L116](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L111-L116) | `export interface GachaPullItem {` |
| `ensureCacheDir` | `function` | [L125-L129](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L125-L129) | `function ensureCacheDir() {` |
| `getSchaleStudents` | `function` | [L134-L199](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L134-L199) | Fetches and caches all Blue Archive students with persistent local disk storage. |
| `getStudentMatchScore` | `function` | [L216-L322](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L216-L322) | Calculates a match relevance score between a student and a search query. Higher scores indicate a more precise match: - 10000: Exact match on full name - 9800: Exact match on cleaned name (ignoring punctuation/parentheses/quotes) - 8500: Exact match on base na |
| `searchSchaleStudent` | `function` | [L327-L366](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L327-L366) | Searches students by Name, DevName, or ID with intelligent relevance scoring. |
| `getStudentImageUrl` | `function` | [L371-L376](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L371-L376) | Gets student high-resolution image URL from SchaleDB. |
| `GachaExecutionResult` | `interface` | [L378-L383](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L378-L383) | `export interface GachaExecutionResult {` |
| `GachaRatesConfig` | `interface` | [L385-L389](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L385-L389) | `export interface GachaRatesConfig {` |
| `executeGachaPull` | `function` | [L396-L473](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L396-L473) | Simulates a Blue Archive Recruitment Gacha pull. Default official rates: 3★ = 3.0%, 2★ = 18.5%, 1★ = 78.5%. On a 10-pull, slot #10 is guaranteed 2★ or 3★. |
| `formatBulletType` | `function` | [L480-L493](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L480-L493) | Formats Bullet / Attack type into rich emoji format. |
| `formatArmorType` | `function` | [L498-L511](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L498-L511) | Formats Armor / Defense type into rich emoji format. |
| `formatSquadType` | `function` | [L516-L518](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L516-L518) | Formats Squad Type (Main / Striker or Support / Special). |
| `getSchaleItems` | `function` | [L532-L580](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L532-L580) | Fetches and caches all SchaleDB items (Skill Blu-rays, Tech Notes, Oopart Artifacts, Activity Reports). |
| `getSchaleItemById` | `function` | [L589-L592](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L589-L592) | Looks up a specific SchaleDB material or item by ID. |
| `getSchaleEquipment` | `function` | [L597-L637](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L597-L637) | Fetches and caches all SchaleDB equipment definitions (Hat, Gloves, Shoes, Bag, Badge, Hairpin, Amulet, Watch, Necklace T1-T9). |
| `getEquipmentByCategoryAndTier` | `function` | [L646-L654](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L646-L654) | Finds the exact SchaleDB equipment piece by category (e.g. "Hat") and tier (1..9). |
| `MaterialRequirement` | `interface` | [L656-L662](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L656-L662) | `export interface MaterialRequirement {` |
| `getSkillUpgradeRecipe` | `function` | [L667-L677](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L667-L677) | Resolves the exact SchaleDB material requirements for upgrading a student's EX Skill (Lv 1 -> 5) or Basic/Passive/Sub Skill (Lv 1 -> 10). |
| `StudentProgressionState` | `interface` | [L759-L771](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L759-L771) | `export interface StudentProgressionState {` |
| `ComputedCombatStats` | `interface` | [L773-L787](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L773-L787) | `export interface ComputedCombatStats {` |
| `calculateStudentCombatStats` | `function` | [L793-L795](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L793-L795) | Calculates a student's authentic combat stats and Combat Power based on SchaleDB Lv1-Lv100 growth curves, Star Grade liberation (1★-5★), Unique Weapon (UE), Skill Levels, Equipment Tiers (T1-T9), and Bond Rank. |
| `calculateArmorMultiplier` | `function` | [L909-L912](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L909-L912) | Blue Archive Official Type Affinity Matrix (BulletType vs ArmorType): - Weak (Effective): 2.0x - Normal: 1.0x - Resisted: 0.5x |
| `calculateTerrainMultiplier` | `function` | [L950-L953](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L950-L953) | Calculates Terrain Mood Adaptation multiplier (D=0.8x, C=0.9x, B=1.0x, A=1.1x, S=1.2x, SS=1.3x). |
| `getRaidBossImageUrls` | `function` | [L978-L982](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L978-L982) | Returns verified SchaleDB Raid Boss image URLs in priority order ('Boss_Portrait_${DevName}_Lobby.png', 'Icon_${DevName}.png'). |
| `fetchSchaleImageBuffer` | `function` | [L1000-L1033](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L1000-L1033) | Safely fetches an image from SchaleDB, verifying that 'Content-Type' is strictly 'image/*' (preventing SchaleDB's SPA HTML 200 OK fallback from being treated as an image) and normalizing WebP/PNG buffers to a clean PNG Buffer via 'sharp' so WhatsApp never rend |
| `SchaleRaidBossInfo` | `interface` | [L1035-L1046](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L1035-L1046) | `export interface SchaleRaidBossInfo {` |
| `getSchaleRaids` | `function` | [L1054-L1054](../../../../../Hoshino-Backend/src/utils/schaledb.ts#L1054-L1054) | Loads all Total Assault Raid Boss definitions from local 'data/schaledb/raids.json' (or fetches from SchaleDB). |
