---
tags: [memory, backend, service, scheduler, bluearchive, birthday]
aliases: [BirthdaySchedulerService, birthdayScheduler]
updated: 2027-01-01
---

# `birthdayScheduler.ts` — Student Birthday Announcement Scheduler

> **Source**: [birthdayScheduler.ts](../../../Hoshino-Backend/src/services/birthdayScheduler.ts)
> **Parent MOC**: [[Hoshino-Backend/services/README|services/README]] · **Task**: [[tasks/solved/TASK-057-student-birthday-announcements|TASK-057]]

## Role & Architectural Scope
Singleton background scheduler started/stopped in [[Hoshino-Backend/index|index.ts]]. Polls every `30s` and dispatches student birthday announcements at `06:00`, `12:00`, and `18:00` in each connected agent's `aiTimezone` (default `Asia/Jakarta`).

- Composes one shared Sharp banner per `(month-day, reward)` cycle via [[Hoshino-Backend/utils/birthdayBanner|birthdayBanner.ts]].
- Sends interactive `quick_reply` buttons (`Wish <Student>`, `Wish Both!` / `Wish All (N)!`, `Upcoming`) when `interactiveButtonsEnabled` is enabled, with automatic image+caption fallback.
- Reserves slots atomically in [[Hoshino-Backend/repositories/birthday.repository|birthday.repository.ts]] to prevent duplicate sends across restarts.
