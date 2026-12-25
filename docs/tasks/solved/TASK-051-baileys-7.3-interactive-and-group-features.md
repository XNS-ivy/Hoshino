---
id: TASK-051
status: solved
tags: [task, solved, backend, baileys, bluearchive, group, utility]
aliases: [TASK-051, Baileys 7.3.0 Interactive & Group Features]
created: 2026-12-25
updated: 2026-12-25
---

# ✅ `TASK-051`: Baileys `7.3.0` Interactive Quick-Actions, Group Admin Reports & Dynamic Poll Option

> **Status**: ✅ Solved
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

---

## 🎯 Objective & Scope

Implemented native **`baileys@7.3.0`** features cleanly following Hoshino's **1 Command Purpose = 1 File** architecture:

1. **Interactive Quick-Action Buttons in `.daily`** ([daily.ts](../../../Hoshino-Backend/src/commands/bluearchive/daily.ts)):
   - Both claimed and already-claimed responses now route through `sendCommandMenu()` (`flowKey: "daily"`) with `quick_reply` buttons (`Pull 10x`, `My Students`, `Raid`, `My Squad`), preserving automatic legacy text fallback.
2. **Group Admin Reports (`baileys@7.3.0` `#3132`)**:
   - New command [reportadmin.ts](../../../Hoshino-Backend/src/commands/group/reportadmin.ts) (`.reportadmin`, `.reportmsg`): reply to a group message to report it to group admins via `sock.groupReportMessageToAdmins(jid, messageId)`.
   - New command [adminreports.ts](../../../Hoshino-Backend/src/commands/group/adminreports.ts) (`.adminreports`, `.reports`): admin-only command to view reported messages (`sock.groupFetchAdminReports(jid)`) or toggle member reporting (`on`/`off` via `sock.groupAllowAdminReports(jid, allow)`).
3. **Dynamic Poll Option Add (`baileys@7.3.0` `#3182`)**:
   - New command [polladd.ts](../../../Hoshino-Backend/src/commands/utility/polladd.ts) (`.polladd`, `.addoption`): reply to (or target latest) WhatsApp Poll to append a new option natively via `sock.sendMessage(jid, { addPollOption: { key, optionName, messageSecret } })`.
4. **Unit Tests**:
   - Added [baileys73Features.test.ts](../../../Hoshino-Backend/tests/baileys73Features.test.ts).

---

## ✅ Verification

- `bun run typecheck`: passed (`0` errors)
- `bunx biome lint .`: passed (`193` files, `0` errors)
- `bun test ./tests/baileys73Features.test.ts`: **`3 pass, 0 fail`** (`16` assertions)
