---
tags: [memory, backend, repositories, momotalk, bluearchive, bond]
aliases: [MomoRepository, momoRepository, SenseiBond, MomoDialogue, MomoSession]
updated: 2026-12-01
---

# 💌 MomoTalk Bond Repository (`momo.repository.ts`)

**Source Code**: [Hoshino-Backend/src/repositories/momo.repository.ts](../../../Hoshino-Backend/src/repositories/momo.repository.ts)

> [!NOTE]
> Manages persistent Blue Archive student relationship levels in `public.sensei_bonds` (Rank 1 -> 20, Memorial Lobby L2D unlock at Rank 5, Pyroxene level-up bonuses) alongside an in-memory 5-minute TTL cache for active multi-turn MomoTalk conversations.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/services/analytics|analytics]], [[Hoshino-Backend/utils/db|sql (`utils/db.ts`)]]
- **External**: `node-cache` (`sessionCache`, `stdTTL: 300`, `checkperiod: 60`)

---

## 📦 Exported Interfaces

- **`SenseiBond`**:
  `{ agentId: string; userJid: string; studentId: number; studentName: string; bondLevel: number; bondExp: number; totalTalks: number; lastTalk: Date | null; createdAt: Date; updatedAt: Date }`
- **`MomoDialogueChoice`**:
  `{ text: string; reply: string; replyBubbles?: string[]; triggersRelationshipEvent?: boolean; exp: number }`
- **`MomoDialogue`**:
  `{ id: string; speaker: string; studentId: number; episodeNumber?: number; favorRequired?: number; openingBubbles?: string[]; message: string; choices: [MomoDialogueChoice, MomoDialogueChoice, MomoDialogueChoice] }`
- **`MomoSession`**:
  `{ studentId: number; studentName: string; dialogue: MomoDialogue; startedAt: number }`

---

## 🛠️ Class Methods (`MomoRepository` / `momoRepository`)

### `getRequiredExp(level: number): number`
Returns `999999` if `level >= 20`, otherwise `100 * level`.

### `getBond(agentId: string, userJid: string, studentId: number, studentName: string): Promise<SenseiBond>`
Upserts an initial `bond_level = 1, bond_exp = 0, total_talks = 0` row into `public.sensei_bonds` and returns the record.

### `addBondExp(agentId: string, userJid: string, studentId: number, studentName: string, expGain: number)`
- **Logic**:
  1. Fetches current bond via `getBond()`.
  2. Loops level-ups while `level < 20 && exp >= getRequiredExp(level)`, deducting threshold EXP per rank.
  3. Awards `50` Pyroxenes per rank gained via `public.sensei_profiles` (resolved cleanly with `resolveUserJid` or `userJid`).
  4. Detects `unlockedMemorialLobby` when `oldLevel < 5 && level >= 5`.
  5. Updates `sensei_bonds` (`bond_level`, `bond_exp`, `total_talks + 1`, `last_talk`), and tracks `ba_momotalk_bond` analytics event.
- **Returns**: `{ oldLevel, newLevel, currentExp, requiredExp, leveledUp, pyroxeneReward, unlockedMemorialLobby }`.

### `getAllBonds(agentId: string, userJid: string): Promise<SenseiBond[]>`
Returns all bond records for a Sensei ordered by `bond_level DESC, bond_exp DESC`.

### Interactive Session Cache (`stdTTL: 300s`)
- `setSession(agentId: string, userJid: string, session: MomoSession): void` — Stores under key `${agentId}:${userJid}`.
- `getSession(agentId: string, userJid: string): MomoSession | null`
- `clearSession(agentId: string, userJid: string): void`
