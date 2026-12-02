---
tags: [memory, backend, command, utility, reminder]
aliases: [remind, reminder, ingatkan, reminders]
updated: 2026-12-02
---

# ⏰ `remind` Command

**Source Code**: [Hoshino-Backend/src/commands/utility/remind.ts](../../../../Hoshino-Backend/src/commands/utility/remind.ts)

> [!NOTE]
> Schedules, lists, and cancels PostgreSQL-persisted WhatsApp reminders delivered automatically by [[Hoshino-Backend/services/reminderScheduler|reminderScheduler]].

---

## 📋 Command Metadata
- **Triggers**: `remind`, `reminder`, `ingatkan`, `reminders`
- **Category**: `utility`
- **Access**: All users (`textOnly: true`)

## 🔧 Behavior & Helpers
- **`parseReminderSchedule(rawTime, now)`**: Extends [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|parseEventDateTime]] with bare shorthand offsets (`15m`, `2h`, `1d`) alongside `20:00`, `besok 08:30`, and `YYYY-MM-DD HH:MM`.
- Supports `.remind <time> | <message>`, `.remind list`, and `.remind del <id>` via [[Hoshino-Backend/repositories/productivity.repository|productivityRepository]].
