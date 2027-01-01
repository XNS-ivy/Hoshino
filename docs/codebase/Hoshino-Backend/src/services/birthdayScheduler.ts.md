---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/services/birthdayScheduler.ts`

**Source**: [birthdayScheduler.ts](../../../../../Hoshino-Backend/src/services/birthdayScheduler.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 363
- **Symbols**: 9

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `getShortTimeZoneLabel` | `function` | [L21-L26](../../../../../Hoshino-Backend/src/services/birthdayScheduler.ts#L21-L26) | `function getShortTimeZoneLabel(timeZone: string): string {` |
| `buildQuickReplyButtons` | `function` | [L28-L31](../../../../../Hoshino-Backend/src/services/birthdayScheduler.ts#L28-L31) | `function buildQuickReplyButtons(` |
| `sendBirthdayAnnouncementToGroup` | `function` | [L84-L96](../../../../../Hoshino-Backend/src/services/birthdayScheduler.ts#L84-L96) | `async function sendBirthdayAnnouncementToGroup(params: {` |
| `BirthdaySchedulerService` | `class` | [L158-L360](../../../../../Hoshino-Backend/src/services/birthdayScheduler.ts#L158-L360) | Background scheduler dispatching Blue Archive student birthday announcements at '06:00', '12:00', and '18:00' in each connected agent's configured timezone. |
| `BirthdaySchedulerService.constructor` | `method` | [L163-L163](../../../../../Hoshino-Backend/src/services/birthdayScheduler.ts#L163-L163) | `private constructor() {}` |
| `BirthdaySchedulerService.getInstance` | `method` | [L165-L170](../../../../../Hoshino-Backend/src/services/birthdayScheduler.ts#L165-L170) | `public static getInstance(): BirthdaySchedulerService {` |
| `BirthdaySchedulerService.start` | `method` | [L175-L186](../../../../../Hoshino-Backend/src/services/birthdayScheduler.ts#L175-L186) | Starts the background birthday announcement polling loop (default: every 30 seconds). |
| `BirthdaySchedulerService.stop` | `method` | [L191-L196](../../../../../Hoshino-Backend/src/services/birthdayScheduler.ts#L191-L196) | Stops the background birthday announcement polling loop cleanly. |
| `BirthdaySchedulerService.processDueAnnouncements` | `method` | [L201-L359](../../../../../Hoshino-Backend/src/services/birthdayScheduler.ts#L201-L359) | Evaluates connected agents and broadcasts due birthday announcements to enabled groups. |
