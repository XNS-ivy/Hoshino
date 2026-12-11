---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/services/reminderScheduler.ts`

**Source**: [reminderScheduler.ts](../../../../../Hoshino-Backend/src/services/reminderScheduler.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 111
- **Symbols**: 6

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ReminderSchedulerService` | `class` | [L6-L108](../../../../../Hoshino-Backend/src/services/reminderScheduler.ts#L6-L108) | `export class ReminderSchedulerService {` |
| `ReminderSchedulerService.constructor` | `method` | [L11-L11](../../../../../Hoshino-Backend/src/services/reminderScheduler.ts#L11-L11) | `private constructor() {}` |
| `ReminderSchedulerService.getInstance` | `method` | [L13-L18](../../../../../Hoshino-Backend/src/services/reminderScheduler.ts#L13-L18) | `public static getInstance(): ReminderSchedulerService {` |
| `ReminderSchedulerService.start` | `method` | [L23-L34](../../../../../Hoshino-Backend/src/services/reminderScheduler.ts#L23-L34) | Starts the background reminder delivery loop (polls every 15 seconds). |
| `ReminderSchedulerService.stop` | `method` | [L39-L44](../../../../../Hoshino-Backend/src/services/reminderScheduler.ts#L39-L44) | Stops the background reminder delivery loop cleanly. |
| `ReminderSchedulerService.processDueReminders` | `method` | [L49-L107](../../../../../Hoshino-Backend/src/services/reminderScheduler.ts#L49-L107) | Checks connected WhatsApp agents and dispatches any due pending reminders. |
