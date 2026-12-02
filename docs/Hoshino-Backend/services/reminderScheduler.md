---
tags: [memory, backend, service, scheduler, reminders]
aliases: [ReminderSchedulerService, reminderScheduler]
updated: 2026-12-02
---

# ⏰ Reminder Scheduler Service (`reminderScheduler.ts`)

**Source Code**: [Hoshino-Backend/src/services/reminderScheduler.ts](../../../Hoshino-Backend/src/services/reminderScheduler.ts)

> [!NOTE]
> Recurring 15-second background worker that claims due PostgreSQL reminders for connected WhatsApp agents and dispatches `@mention` alerts safely across restarts.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/modules/baileys/socket|socketManager]], [[Hoshino-Backend/repositories/productivity.repository|productivityRepository]], [[Hoshino-Backend/repositories/command.repository|commandRepository]], [[Hoshino-Backend/utils/logger|logger]]
- **Lifecycle**: Started in [[Hoshino-Backend/index|index.ts]] after `initDatabase()` and stopped on `SIGINT`/`SIGTERM`.

---

## 🔧 Methods
- **`start(intervalMs = 15_000): void`**: Starts the single-flight polling interval.
- **`stop(): void`**: Clears active interval timer on shutdown.
- **`processDueReminders(): Promise<number>`**: Queries currently `connected` agent IDs from `socketManager`, claims up to 25 due rows via `productivityRepository.claimDueReminders()`, sends reminder messages (tagging creator in groups), and logs delivery failures cleanly via Crashlytics hooks.
