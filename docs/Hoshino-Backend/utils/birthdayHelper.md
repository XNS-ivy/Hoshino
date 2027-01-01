---
tags: [memory, backend, utils, bluearchive, birthday]
aliases: [birthdayHelper, Student Birthday Helpers]
updated: 2027-01-01
---

# `birthdayHelper.ts` — Pure Student Birthday Helpers

> **Source**: [birthdayHelper.ts](../../../Hoshino-Backend/src/utils/birthdayHelper.ts)
> **Parent MOC**: [[Hoshino-Backend/utils/README|utils/README]] · **Task**: [[tasks/solved/TASK-057-student-birthday-announcements|TASK-057]]

## Role & Architectural Scope
Pure, database-free helpers parsing SchaleDB `BirthDay` strings (`"M/D"` or `"-"`), collapsing alternate student outfits into canonical character groups, computing upcoming birthdays across year boundaries, checking `06:00` / `12:00` / `18:00` timezone slots with a 15-minute grace window, and matching manual Indonesian/English/Japanese birthday wishes.

## Key Exports
- `BIRTHDAY_ANNOUNCEMENT_HOURS` (`[6, 12, 18]`)
- `parseSchaleBirthday(raw?: string | null): ParsedBirthday | null`
- `getBirthdayCharactersForDate(students, month, day): BirthdayCharacterGroup[]`
- `getUpcomingBirthdays(students, fromYear, fromMonth, fromDay, daysAhead = 7, maxDates = 10): UpcomingBirthdayEntry[]`
- `getZonedDateParts(date: Date, timeZone = "Asia/Jakarta"): ZonedDateParts`
- `isWithinAnnouncementWindow(hour, minute, targetHours, graceMinutes = 15): number | null`
- `hasBirthdayWishKeyword(text: string): boolean`
- `detectBirthdayWish(text: string, todayCharacters): BirthdayCharacterGroup[]`
- `resolveBirthdayClaimTargets(rawQuery: string, todayCharacters): BirthdayCharacterGroup[]`
- `buildBirthdayAnnouncementText(params): string`
