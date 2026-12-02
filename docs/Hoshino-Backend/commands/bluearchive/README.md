---
tags: [memory, backend, commands, bluearchive, moc]
aliases: [Blue Archive Commands, BA RPG Commands]
updated: 2026-12-01
---

# 🎓 Blue Archive RPG Commands (`bluearchive/`)

> **Source Directory**: [Hoshino-Backend/src/commands/bluearchive](../../../../Hoshino-Backend/src/commands/bluearchive/)
> **Parent Index**: [[Hoshino-Backend/commands/README|Backend Commands MOC]] · [[Hoshino-Backend/README|Backend Root MOC]]

> [!NOTE]
> Map of Content for all 15 Blue Archive RPG, gacha, progression, raid, and AI persona commands under `Hoshino-Backend/src/commands/bluearchive/`. Every command implements `ICommand` from [[Hoshino-Backend/types/command|Command Types]].

---

## 📋 Command Inventory

| Command File | Primary Trigger | Aliases | Core Role | Memory Note | Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `daily.ts` | `daily` | `—` | Daily Pyroxene, Credit, Report & ticket claim | [[Hoshino-Backend/commands/bluearchive/daily|daily]] | [daily.ts](../../../../Hoshino-Backend/src/commands/bluearchive/daily.ts) |
| `duel.ts` | `duel` | `pvp`, `tactical`, `bet`, `taruhan` | 3-phase Tactical PvP betting & leaderboard | [[Hoshino-Backend/commands/bluearchive/duel|duel]] | [duel.ts](../../../../Hoshino-Backend/src/commands/bluearchive/duel.ts) |
| `eleph.ts` | `eleph` | `claimeleph`, `claim` | View or convert duplicate Eleph into Pyroxenes | [[Hoshino-Backend/commands/bluearchive/eleph|eleph]] | [eleph.ts](../../../../Hoshino-Backend/src/commands/bluearchive/eleph.ts) |
| `gacha.ts` | `gacha` | `pull` | Execute 1x or 10x student recruitment | [[Hoshino-Backend/commands/bluearchive/gacha|gacha]] | [gacha.ts](../../../../Hoshino-Backend/src/commands/bluearchive/gacha.ts) |
| `hoshino.ts` | `hoshino` | `ojisan`, `oji-san`, `takanashi` | Conversational Hoshino AI persona, expression reactions & command delegate | [[Hoshino-Backend/commands/bluearchive/hoshino|hoshino]] | [hoshino.ts](../../../../Hoshino-Backend/src/commands/bluearchive/hoshino.ts) |
| `hoshinoemote.ts` | `hoshinoemote` | `hoshinoreact`, `hemote`, `emote` | Curated Takanashi Hoshino facial expression reaction stickers | [[Hoshino-Backend/commands/bluearchive/hoshinoemote|hoshinoemote]] | [hoshinoemote.ts](../../../../Hoshino-Backend/src/commands/bluearchive/hoshinoemote.ts) |
| `inventory.ts` | `inventory` | `bag`, `materials` | Categorized Reports, Blu-rays, Notes, Ooparts & Gear | [[Hoshino-Backend/commands/bluearchive/inventory|inventory]] | [inventory.ts](../../../../Hoshino-Backend/src/commands/bluearchive/inventory.ts) |
| `momotalk.ts` | `momotalk` | `momo`, `talk`, `bond`, `affection` | Interactive MomoTalk dialogue, Bond & Memorial Lobby | [[Hoshino-Backend/commands/bluearchive/momotalk|momotalk]] | [momotalk.ts](../../../../Hoshino-Backend/src/commands/bluearchive/momotalk.ts) |
| `mystudent.ts` | `mystudent` | `students`, `pyroxene` | Sensei roster inspection, star filter & student card | [[Hoshino-Backend/commands/bluearchive/mystudent|mystudent]] | [mystudent.ts](../../../../Hoshino-Backend/src/commands/bluearchive/mystudent.ts) |
| `raid.ts` | `raid` | `boss`, `totalassault`, `grandassault` | Total Assault / Grand Assault boss fights & rankings | [[Hoshino-Backend/commands/bluearchive/raid|raid]] | [raid.ts](../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts) |
| `spark.ts` | `spark` | `—` | Redeem spark points for guaranteed 3-star pull | [[Hoshino-Backend/commands/bluearchive/spark|spark]] | [spark.ts](../../../../Hoshino-Backend/src/commands/bluearchive/spark.ts) |
| `squad.ts` | `squad` | `party` | Configure 4 Striker + 2 Special formation or auto-best | [[Hoshino-Backend/commands/bluearchive/squad|squad]] | [squad.ts](../../../../Hoshino-Backend/src/commands/bluearchive/squad.ts) |
| `student.ts` | `student` | `ba`, `murid`, `schale` | Search SchaleDB student encyclopedia & variants | [[Hoshino-Backend/commands/bluearchive/student|student]] | [student.ts](../../../../Hoshino-Backend/src/commands/bluearchive/student.ts) |
| `upgrade.ts` | `upgrade` | `levelup`, `skillup`, `gearup`, `mystic` | Upgrade level, EX/Normal skills, gear tier & Mystic/UE | [[Hoshino-Backend/commands/bluearchive/upgrade|upgrade]] | [upgrade.ts](../../../../Hoshino-Backend/src/commands/bluearchive/upgrade.ts) |
| `weeklyboss.ts` | `weeklyboss` | `bounty` | Bounty / weekly rotating boss combat & smart drops | [[Hoshino-Backend/commands/bluearchive/weeklyboss|weeklyboss]] | [weeklyboss.ts](../../../../Hoshino-Backend/src/commands/bluearchive/weeklyboss.ts) |

---

## 🔗 Shared Infrastructure

- **Identity & Progression**: [[Hoshino-Backend/repositories/gacha.repository|Gacha Repository]] (`claimDaily`, `processGachaPull`, `saveStudent`, `claimElephToPyroxenes`, `setSquad`, `redeemSpark`, `recordRaidBattle`).
- **Affection & Scraping**: [[Hoshino-Backend/repositories/momo.repository|Momo Repository]] & [[Hoshino-Backend/utils/momotalkScraper|MomoTalk Scraper]].
- **Student Data & Rendering**: [[Hoshino-Backend/utils/schaledb|SchaleDB Utility]].
- **Shared Helpers Exported by Commands**:
  - [[Hoshino-Backend/commands/bluearchive/upgrade|upgrade]] exports `resolveCanonicalSensei`, `findOwnedStudentByQuery`, and `resolveSenseiSquad`.
  - [[Hoshino-Backend/commands/bluearchive/raid|raid]] exports `getRaidBosses`, `getRecommendedCounter`, `getActiveWeeklyBoss`, `generateSmartMaterialDrops`, and `SchaleRaidBoss`.
