---
tags: [memory, backend, utils, bluearchive, schaledb, gacha, combat]
aliases: [SchaleDB, searchSchaleStudent, executeGachaPull, calculateStudentCombatStats]
updated: 2026-12-01
---

# 🎓 SchaleDB Data, Gacha & Combat Engine (`schaledb.ts`)

**Source Code**: [Hoshino-Backend/src/utils/schaledb.ts](../../../Hoshino-Backend/src/utils/schaledb.ts)

> [!NOTE]
> Local 7-day JSON cache and calculation engine for Blue Archive data sourced from `https://schaledb.com/data/en/`. Powers student search, gacha probability rolls, exact per-student skill/equipment upgrade recipes, Lv 1-90 combat stat formulas, armor/terrain damage multipliers, and image verification.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/logger|logger]]
- **External**: `node:fs`, `node:path`, `sharp`
- **Local Cache Directory**: `process.cwd()/data/schaledb/` (`students.json`, `items.json`, `equipment.json`, `raids.json`; TTL = `7 days`)

---

## 📦 Exported Interfaces

- **`SchaleStudentSkillEntry`**: `{ Name?: string; Desc?: string; Parameters?: string[][]; Cost?: number[] }`
- **`SchaleStudent`**: Complete student metadata (ID, Name variants, School, Club, `StarGrade`, `SquadType`, `TacticRole`, `BulletType`, `ArmorType`, growth stats, skills, `SkillExMaterial`/`SkillMaterial`, `Weapon`, `Gear`, `FavorStatType`).
- **`SchaleItem`**: `{ Id, Name, Desc?, Category, SubCategory?, Rarity, Quality?, ExpValue?, Icon? }`
- **`SchaleEquipment`**: `{ Id, Category, Rarity, Tier, Icon?, Name, Desc?, MaxLevel?, StatType?, StatValue?, Recipe?, RecipeCost? }`
- **`GachaPullItem`**: `{ student: SchaleStudent; starGrade: number; isGuaranteed2Star?: boolean; isRateUp?: boolean }`
- **`GachaExecutionResult`**: `{ results: GachaPullItem[]; threeStars: SchaleStudent[]; twoStars: SchaleStudent[]; oneStars: SchaleStudent[] }`
- **`GachaRatesConfig`**: `{ star3Rate?: number; star2Rate?: number; star1Rate?: number }`
- **`MaterialRequirement`**: `{ itemId, itemName, category, rarity, requiredCount }`
- **`StudentProgressionState` / `ComputedCombatStats`**: Input progression parameters and derived combat stats + `combatPower`.
- **`SchaleRaidBossInfo`**: `{ Id, Name, DevName, PathName, Faction?, ArmorType, BulletType, BulletTypeInsane, Terrain?, Profile? }`

---

## 🔧 Functions

### Dataset Loaders & Search
- **`getSchaleStudents(): Promise<SchaleStudent[]>`**: Checks in-memory cache (`CACHE_TTL_MS`), local `students.json`, or fetches `https://schaledb.com/data/en/students.json` filtering valid `(Id, Name, StarGrade)` records and persisting to disk. Falls back to stale memory cache on HTTP error.
- **`getStudentMatchScore(candidateName, query, devName?, familyName?, personalName?): number`**: Deterministic tiered scorer (`0..10000`) preventing false substring matches (e.g., `"Mari"` matching inside `"Himari"`):
  - `10000`: Exact raw lowercase match
  - `9800`: Cleaned punctuation exact match
  - `8500`: Base name exact match (stripping `(...)` / `[...]`)
  - `7000..7800`: Multi-token match (`"mari track"`)
  - `5000..6500`: Whole-word boundary regex match
  - `3000..4500`: Prefix match (`startsWith`)
  - `2300..4000`: `PersonalName` / `FamilyName` / `DevName` matches
- **`searchSchaleStudent(query: string): Promise<SchaleStudent[]>`**: Exact numeric ID lookup first, otherwise scores and sorts all students descending by score then alphabetically.
- **`getSchaleItems()` / `getSchaleItemById(itemId)` / `getSchaleEquipment()` / `getEquipmentByCategoryAndTier(category, tier)` / `getSchaleRaids()`**: Load and cache `items.json`, `equipment.json`, and `raids.json` from disk or `schaledb.com`.

### Gacha & Formatting
- **`executeGachaPull(pullCount = 10, guarantee3Star = false, rateUpStudentId?, ratesConfig?): Promise<GachaExecutionResult>`** *(alias: `simulateGacha`)*:
  - Uses default official rates (`3.0%` 3★, `18.5%` 2★, `78.5%` 1★) unless overridden via `ratesConfig`.
  - Slot #10 on a 10-pull (`pullCount === 10 && i === 9`) guarantees at least 2★ (`isGuaranteed2Star`).
  - Supports rate-up 3★ boost (`0.7 / 3.0` probability when `rateUpStudentId` is supplied) or guaranteed 3★ spark mode (`guarantee3Star`).
- **`formatBulletType(type)` / `formatArmorType(type)` / `formatSquadType(type)`**: Emoji formatters for chat cards.

### Upgrades, Combat Stats & Images
- **`getSkillUpgradeRecipe(student, skillType: "ex" | "normal" | "passive" | "sub", currentLevel): Promise<{ canUpgrade, targetLevel, creditCost, materials, reason? }>`**:
  - Caps EX Skill at Lv 5 (`exCreditCosts`: `[80k, 500k, 3M, 10M]`) using `SkillExMaterial`.
  - Caps Normal/Passive/Sub Skills at Lv 10 (`subCreditCosts`: `5k..4M`) using `SkillMaterial`.
- **`calculateStudentCombatStats(student, prog?): ComputedCombatStats`**:
  - Linearly interpolates Lv `1..90` base ATK/HP/DEF/HEAL over `(level - 1) / 99`.
  - Applies Star multipliers (`1★=1.0`, `2★=1.06`, `3★=1.14`, `4★=1.25`, `5★=1.38`), Unique Weapon stats (`UE 1★-3★`), Equipment T1-T9 slot bonuses (`eq1` ATK/ACC, `eq2` HP/DEF/EVA, `eq3` HEAL/CRIT), Bond bonus (`+1%` per rank up to `+35%`), Passive bonus, Skill damage multipliers (`exMultiplier`, `skillMultiplier`), and weighted `combatPower`.
- **`calculateArmorMultiplier(bulletType, armorType)`**: Returns `2.0x` Weak, `1.5x` Sonic->Unarmed, `1.0x` Normal, or `0.5x` Resist.
- **`calculateTerrainMultiplier(student, terrain = "Outdoor")`**: Maps adaptation grades `0..5` -> `0.8x` (D) through `1.3x` (SS).
- **`getStudentImageUrl(id, type?)`** & **`getRaidBossImageUrls(boss)`**: Builds SchaleDB CDN URLs.
- **`fetchSchaleImageBuffer(urlOrCandidates): Promise<Buffer | null>`**: Validates `res.ok`, strictly enforces `content-type` starting with `"image/"` (rejecting HTML SPA 200 fallbacks) and `rawBuf.length >= 128`, then transcodes via `sharp(rawBuf).png().toBuffer()` for WhatsApp compatibility.
