---
id: TASK-053
status: solved
tags: [task, solved, backend, group, moderation, postgres]
aliases: [TASK-053, Group Warnings & TopChat Leaderboard]
created: 2026-12-25
updated: 2026-12-25
---

# ✅ `TASK-053`: Group Warning System (`.warn`, `.warns`, `.resetwarn`) & `.topchat` Leaderboard

> **Status**: ✅ Solved
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

---

## 🎯 Objective & Scope

Added PostgreSQL-backed group moderation & engagement features (strictly **1 Command Purpose = 1 File**):

1. **Database Schema (`public.group_warnings`)** in [db.ts](../../../Hoshino-Backend/src/utils/db.ts).
2. **Repository (`warningRepository`)** in [warning.repository.ts](../../../Hoshino-Backend/src/repositories/warning.repository.ts): atomic `addWarning`, `getWarning`, `resetWarning`, and `listGroupWarnings`.
3. **Leaderboard Query (`getGroupTopChatters`)** in [message.repository.ts](../../../Hoshino-Backend/src/repositories/message.repository.ts): aggregates non-bot message counts in `public.messages` over a rolling day window (`1..90`).
4. **Commands (`src/commands/group/`)**:
   - [warn.ts](../../../Hoshino-Backend/src/commands/group/warn.ts) — Admin-only warning strike (`3/3` auto-kicks when bot is admin, then clears strikes; exempts bot and bot owners).
   - [warns.ts](../../../Hoshino-Backend/src/commands/group/warns.ts) — Check a user's warnings or list all warned members in the group.
   - [resetwarn.ts](../../../Hoshino-Backend/src/commands/group/resetwarn.ts) — Admin-only reset of a user's warning strikes.
   - [topchat.ts](../../../Hoshino-Backend/src/commands/group/topchat.ts) — Group activity leaderboard (default last `7` days).
5. **Unit Tests**: [groupWarningsAndTopchat.test.ts](../../../Hoshino-Backend/tests/groupWarningsAndTopchat.test.ts).

---

## ✅ Verification

- `bun run typecheck`: passed (`0` errors)
- `bunx biome lint .`: passed (`204` files, `0` errors)
- `bun test ./tests/groupWarningsAndTopchat.test.ts`: **`4 pass, 0 fail`** (`17` assertions)
