---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/utils/birthdayHelper.ts`

**Source**: [birthdayHelper.ts](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 485
- **Symbols**: 20

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ParsedBirthday` | `interface` | [L3-L6](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L3-L6) | `export interface ParsedBirthday {` |
| `BirthdayCharacterGroup` | `interface` | [L8-L26](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L8-L26) | `export interface BirthdayCharacterGroup {` |
| `UpcomingBirthdayEntry` | `interface` | [L28-L34](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L28-L34) | `export interface UpcomingBirthdayEntry {` |
| `ZonedDateParts` | `interface` | [L36-L44](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L36-L44) | `export interface ZonedDateParts {` |
| `BIRTHDAY_ANNOUNCEMENT_HOURS` | `export` | [L46-L79](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L46-L79) | `export const BIRTHDAY_ANNOUNCEMENT_HOURS = [6, 12, 18] as const` |
| `normalizeTextToken` | `function` | [L73-L79](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L73-L79) | `function normalizeTextToken(raw: string): string {` |
| `toSlugKey` | `function` | [L81-L87](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L81-L87) | `function toSlugKey(raw: string): string {` |
| `isBaseVariantName` | `function` | [L89-L91](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L89-L91) | `function isBaseVariantName(name: string): boolean {` |
| `parseSchaleBirthday` | `function` | [L96-L107](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L96-L107) | Parses SchaleDB's 'BirthDay' string ('"M/D"' without leading zeros, or '"-"' when unknown). |
| `formatBirthdayDateLabel` | `function` | [L112-L115](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L112-L115) | Returns a readable short date label (e.g. '"Jan 2"', '"Feb 19"'). |
| `formatAnnouncementSlotLabel` | `function` | [L120-L125](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L120-L125) | Returns a human-readable slot label for announcement messages ('06:00', '12:00', '18:00'). |
| `getZonedDateParts` | `function` | [L130-L172](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L130-L172) | Resolves calendar date/time parts inside a target IANA timezone (falling back to 'Asia/Jakarta'). |
| `isWithinAnnouncementWindow` | `function` | [L178-L187](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L178-L187) | Checks whether the current local hour/minute falls within an announcement slot window. A 15-minute grace period ensures brief restarts or reconnects still dispatch the slot cleanly. |
| `getBirthdayCharactersForDate` | `function` | [L193-L284](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L193-L284) | Groups all SchaleDB students matching a birthday date into canonical character entries so alternate outfits (e.g. Hoshino / Swimsuit / Armed) collapse into a single birthday. |
| `getUpcomingBirthdays` | `function` | [L290-L320](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L290-L320) | Finds upcoming student birthdays over the next 'daysAhead' days starting from tomorrow. Wraps cleanly across year boundaries (December -> January). |
| `hasBirthdayWishKeyword` | `function` | [L325-L327](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L325-L327) | Fast zero-allocation pre-check to skip passive wish scanning on ordinary group messages. |
| `detectBirthdayWish` | `function` | [L334-L366](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L334-L366) | Detects which of today's birthday characters a user is wishing Happy Birthday to. Supports explicit names (e.g. "HBD Hoshino", "Selamat ultah Hina & Kisaki") and group wishes ("HBD semua", "Happy birthday all") when there are multiple students celebrating toda |
| `resolveBirthdayClaimTargets` | `function` | [L371-L396](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L371-L396) | Matches a command query ('characterKey', student name, or '"all"') against today's birthday list. |
| `formatStudentNameList` | `function` | [L401-L409](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L401-L409) | Formats a concise list of names ('"Hoshino"', '"Hanako & Saya"', '"A, B & C"'). |
| `buildBirthdayAnnouncementText` | `function` | [L414-L421](../../../../../Hoshino-Backend/src/utils/birthdayHelper.ts#L414-L421) | Builds the announcement caption/body text shared across interactive and legacy text modes. |
