---
id: TASK-057
status: solved
tags: [task, solved, backend, frontend, bluearchive, group, scheduler, sharp]
aliases: [TASK-057, Student Birthday Announcements, Birthday Pyroxene Claim]
created: 2027-01-01
updated: 2027-01-01
---

# ✅ `TASK-057`: Student Birthday Announcements, Dynamic Sharp Banners & Pyroxene Claims

> **Status**: ✅ Solved (Awaiting User Runtime Verification)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Scope

Add a per-group **Student Birthday Announcement** system for Blue Archive students backed by SchaleDB's `BirthDay` data (`M/D` format):

1. **Per-Group Opt-In (Admin-Only & Frontend Toggle)**:
   - Disabled (`false`) by default for every WhatsApp group.
   - Only **group admins** (or bot owners) can enable/disable via command (e.g., `.birthday on` / `.birthday off`).
   - Also configurable directly in the Web Console under [[Hoshino-Frontend/components/settings/GroupSettingsTab|GroupSettingsTab]] (`Student Birthday` checkbox toggle).
2. **3x Daily Announcement Schedule (`06:00`, `12:00`, `18:00`)**:
   - Uses each agent's configured timezone (`agent.aiTimezone`, default `Asia/Jakarta` / WIB `UTC+7`).
   - Persists dispatched `(agent_id, group_jid, day_key, slot_hour)` rows in PostgreSQL so server restarts or reconnects **never duplicate** a slot announcement.
   - Deduplicates student alt variants (`Hoshino`, `Hoshino (Swimsuit)`, `Hoshino (Armed)`) into a **single canonical character entry** per birthday.
   - Handles **multiple distinct students sharing the same birthday** (e.g., `2/19`: `Hina` & `Kisaki`) cleanly in one announcement with separate claim buttons/targets per character.
3. **Interactive Button + Manual Wish Claim Flow**:
   - **Button Claim**: Announcement sends a quick-reply interactive button (respecting `agent.interactiveButtonsEnabled` with automatic plain-text fallback on legacy mode or NACK `479`) whose ID dispatches directly to `.birthdayclaim <characterKey>`.
   - **Manual Command Claim**: Users can run `.birthdayclaim <student>` / `.bdayclaim <student>`.
   - **Natural Chat Wish Claim**: Users in an enabled group can type a birthday greeting containing the student's name (e.g., *"Happy Birthday Hoshino"*, *"Selamat ulang tahun Hoshino"*, *"HBD Hoshino"*, *"Met ultah Hoshino"*) and receive an automatic claim reply without needing a command prefix.
4. **Ownership Gate & Once-Per-Day Claim Rule**:
   - Only Senseis who **own at least one variant** of the birthday student in `public.sensei_students` can claim the reward.
   - Default reward is **600 Pyroxenes** (half of a `1,200` 10x gacha pull; configurable per agent as `birthday_reward_pyroxenes` in [[Hoshino-Frontend/components/settings/BlueArchiveSettingsTab|BlueArchiveSettingsTab]]).
   - Strictly limited to **1 claim per user per birthday student per calendar day** across all 3 announcement slots (`06:00`, `12:00`, `18:00`) and across all enabled groups (enforced via PostgreSQL `PRIMARY KEY` atomic `INSERT ... ON CONFLICT DO NOTHING`).

---

## 🧩 Related Modules

- **Backend**:
  - [[Hoshino-Backend/utils/schaledb|schaledb.ts]] ([source](../../../Hoshino-Backend/src/utils/schaledb.ts)) — `SchaleStudent.BirthDay` (`"M/D"` or `"-"`)
  - [[Hoshino-Backend/utils/db|db.ts]] ([source](../../../Hoshino-Backend/src/utils/db.ts)) — schema initialization & migrations
  - [[Hoshino-Backend/repositories/command.repository|command.repository.ts]] ([source](../../../Hoshino-Backend/src/repositories/command.repository.ts)) — `agent_group_settings`
  - [[Hoshino-Backend/repositories/gacha.repository|gacha.repository.ts]] ([source](../../../Hoshino-Backend/src/repositories/gacha.repository.ts)) — `agent_bluearchive_settings`, `sensei_students`, `addPyroxenes()`
  - [[Hoshino-Backend/services/reminderScheduler|reminderScheduler.ts]] ([source](../../../Hoshino-Backend/src/services/reminderScheduler.ts)) — reference background polling singleton
  - [[Hoshino-Backend/services/commandLoader|commandLoader.ts]] ([source](../../../Hoshino-Backend/src/services/commandLoader.ts)) — `executeMessage()`, `extractInteractiveCommandInput()`, non-prefix passive hook
  - [[Hoshino-Backend/modules/baileys/utils/commandMenuPanel|commandMenuPanel.ts]] ([source](../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts)) — interactive button & legacy fallback conventions
  - [[Hoshino-Backend/routes/agents|agents.ts]] ([source](../../../Hoshino-Backend/src/routes/agents.ts)) — `PATCH /api/agents/:id/groups/:jid` and Blue Archive settings endpoints
  - [[Hoshino-Backend/index|index.ts]] ([source](../../../Hoshino-Backend/src/index.ts)) — scheduler start/stop lifecycle
- **Frontend**:
  - [[Hoshino-Frontend/components/settings/README|settings/README]] · [settingsTypes.ts](../../../Hoshino-Frontend/src/components/settings/settingsTypes.ts) — `GroupSettingsItem`
  - [[Hoshino-Frontend/components/settings/GroupSettingsTab|GroupSettingsTab.tsx]] ([source](../../../Hoshino-Frontend/src/components/settings/GroupSettingsTab.tsx)) — per-group toggle checkbox
  - [[Hoshino-Frontend/components/settings/BlueArchiveSettingsTab|BlueArchiveSettingsTab.tsx]] ([source](../../../Hoshino-Frontend/src/components/settings/BlueArchiveSettingsTab.tsx)) — reward Pyroxene configuration field
  - [[Hoshino-Frontend/types|types.ts]] ([source](../../../Hoshino-Frontend/src/types.ts)) — `AgentBlueArchiveSettings`

---

## 🧠 Architecture & Implementation Plan

### End-to-End Flow

```mermaid
flowchart TD
    CFG["Admin runs .birthday on\nor toggles Frontend GroupSettingsTab"] --> DB_GRP[("agent_group_settings\nbirthday_announce_enabled = true")]
    SCHED["BirthdaySchedulerService\n(polls every 30s)"] --> TZ{"Matches 06:00 / 12:00 / 18:00\nin agent.aiTimezone?"}
    TZ -- "No" --> WAIT["Idle until next tick"]
    TZ -- "Yes" --> LOOKUP["getStudentsWithBirthday(month, day)\ngrouped by canonical characterKey"]
    LOOKUP --> SLOT{"Slot already logged in\nstudent_birthday_announcements?"}
    SLOT -- "Yes" --> WAIT
    SLOT -- "No" --> SEND["Claim slot row + send to enabled group\n(Image + Quick Reply Button or Plain-Text Fallback)"]
    SEND --> WISH["User interacts via:\n1) Tap Quick-Reply Button\n2) .birthdayclaim <name>\n3) Natural wish: 'HBD/Selamat ultah <name>'"]
    WISH --> MATCH{"Is character's birthday today\n& group enabled?"}
    MATCH -- "No" --> IGNORE["Passive: ignore silently\nCommand: reply friendly hint"]
    MATCH -- "Yes" --> OWN{"Owns ANY variant of student\nin public.sensei_students?"}
    OWN -- "No" --> NO_OWN["Reply: student not owned yet\n(suggest .gacha)"]
    OWN -- "Yes" --> ATOMIC["Atomic INSERT into\nstudent_birthday_claims\n(PK: agent_id, user_jid, character_key, day_key)"]
    ATOMIC -- "Conflict (Already Claimed)" --> DUP["Reply: already claimed today\n(1x/day across 06:00/12:00/18:00)"]
    ATOMIC -- "Inserted" --> REWARD["gachaRepository.addPyroxenes(+600)\nReply: Celebration + new balance"]
```

### 1. SchaleDB Birthday Helper (`Hoshino-Backend/src/utils/birthdayHelper.ts`)
Verified live SchaleDB facts (`286` students):
- `BirthDay` format is **`"M/D"`** (no leading zeros, e.g., `"1/2"` for Hoshino, `"3/12"` for Aru) or **`"-"`** (unknown/collab — excluded).
- Alt variants share the same birthday and `FamilyName` / `PersonalName` (e.g., `1/2`: `Hoshino` `10005`, `Hoshino (Swimsuit)` `10045`, `Hoshino (Armed)` `10098` & `10099`).
- Multiple distinct characters can share the same date (e.g., `2/19`: `Hina` + `Kisaki`).

Pure helper functions to build (with full Bun unit tests):
- `parseSchaleBirthday(raw?: string): { month: number; day: number } | null`
- `getBirthdayCharactersForDate(students: SchaleStudent[], month: number, day: number): BirthdayCharacterGroup[]`
  - Returns `{ characterKey, displayName, personalName, familyName, school, representativeStudentId, variantIds: number[], matchAliases: string[] }`.
- `getZonedDateParts(date: Date, timeZone: string): { year, month, day, hour, minute, dayKey }` using `Intl.DateTimeFormat`.
- `detectBirthdayWish(text: string, birthdayChars: BirthdayCharacterGroup[]): BirthdayCharacterGroup[]`
  - Matches greetings (`happy birthday`, `hbd`, `selamat ulang tahun`, `selamat ultah`, `met ultah`, `ultah`, `otanjoubi`, `hb`) + student name/alias with word-boundary checks to prevent false positives on random chat.
  - Supports naming multiple birthday students in one message on shared birthdays (`2/19` Hina & Kisaki).
- `isWithinAnnouncementWindow(hour: number, minute: number, targetHours = [6, 12, 18], graceMinutes = 15): number | null`
  - Uses a 15-minute grace window after `06:00`, `12:00`, and `18:00` so brief restarts or reconnects still deliver the slot without firing far outside the hour.

### 2. Database Schema Changes (`Hoshino-Backend/src/utils/db.ts`)
1. **Per-group toggle**:
   ```sql
   ALTER TABLE public.agent_group_settings
     ADD COLUMN IF NOT EXISTS birthday_announce_enabled BOOLEAN DEFAULT false;
   ```
2. **Per-agent configurable reward** (default `600` = half of default `1,200` 10x gacha cost):
   ```sql
   ALTER TABLE public.agent_bluearchive_settings
     ADD COLUMN IF NOT EXISTS birthday_reward_pyroxenes INT DEFAULT 600;
   ```
3. **Announcement dispatch ledger** (prevents duplicate sends per slot across restarts):
   ```sql
   CREATE TABLE IF NOT EXISTS public.student_birthday_announcements (
     agent_id VARCHAR(255) NOT NULL,
     group_jid VARCHAR(255) NOT NULL,
     day_key VARCHAR(10) NOT NULL,
     slot_hour INT NOT NULL,
     character_keys TEXT[] NOT NULL DEFAULT '{}',
     message_id VARCHAR(255),
     sent_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
     PRIMARY KEY (agent_id, group_jid, day_key, slot_hour)
   );
   ```
4. **Atomic daily claim ledger** (guarantees 1 claim per user per birthday character per day across all 3 slots and all groups):
   ```sql
   CREATE TABLE IF NOT EXISTS public.student_birthday_claims (
     agent_id VARCHAR(255) NOT NULL,
     user_jid VARCHAR(255) NOT NULL,
     character_key VARCHAR(128) NOT NULL,
     day_key VARCHAR(10) NOT NULL,
     group_jid VARCHAR(255),
     matched_student_id INT,
     reward_pyroxenes INT NOT NULL,
     claim_source VARCHAR(16) NOT NULL, -- 'button' | 'command' | 'manual_wish'
     claimed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
     PRIMARY KEY (agent_id, user_jid, character_key, day_key)
   );
   ```

### 3. Repository (`Hoshino-Backend/src/repositories/birthday.repository.ts`)
Keep all SQL inside `src/repositories/`:
- `getEnabledGroups(agentIds: string[])` — lists all groups with `birthday_announce_enabled = true` and `bot_enabled = true`.
- `tryClaimAnnouncementSlot(agentId, groupJid, dayKey, slotHour, characterKeys)` — atomic `INSERT ... ON CONFLICT DO NOTHING RETURNING 1`.
- `recordAnnouncementMessageId(agentId, groupJid, dayKey, slotHour, messageId)` — optional audit link.
- `findOwnedVariant(agentId, userJid, variantIds: number[])` — checks `public.sensei_students` for ANY owned variant using canonicalized `gachaRepository.resolveUserJid` / JID variants.
- `tryClaimBirthdayReward(params)` — wraps atomic `INSERT INTO public.student_birthday_claims ... ON CONFLICT DO NOTHING` + `gachaRepository.addPyroxenes()` so concurrent double-taps on a button or rapid chat messages **cannot double-pay**.

### 4. Scheduler Service (`Hoshino-Backend/src/services/birthdayScheduler.ts`)
Mirrors [[Hoshino-Backend/services/reminderScheduler|ReminderSchedulerService]] (started/stopped in `src/index.ts`):
- Polls every `30_000` ms (`isProcessing` re-entrancy guard).
- Checks connected agents (`socketManager.getAllAgentSessions()`).
- Resolves today's `(month, day, hour, minute, dayKey)` using `agent.aiTimezone || "Asia/Jakarta"`.
- When inside a target slot window (`06:00`, `12:00`, `18:00` + grace window) and at least one student has a birthday today:
  - Fetches all enabled groups for that agent (`bot_enabled = true AND birthday_announce_enabled = true`).
  - Atomically claims `(agentId, groupJid, dayKey, slotHour)`.
  - Builds announcement card with student HD artwork (`fetchSchaleImageBuffer([collection, portrait])`), birthday greeting copy, reward info (`+600 Pyroxenes`), and slot label (`06:00` Morning / `12:00` Noon / `18:00` Evening).
  - If `agent.interactiveButtonsEnabled` is `true`, sends native `quick_reply` button(s) (`id: "${prefix}birthdayclaim ${char.characterKey}"`, `text: "🎂 Wish ${char.displayName}"` — up to 3 buttons cleanly; if >3 characters share a date, falls back to listing `.birthdayclaim <name>`).
  - If `interactiveButtonsEnabled` is `false` or interactive send fails/NACKs, sends clean plain-text (or image+caption) fallback explaining both manual wish phrasing and `.birthdayclaim <name>`.
  - Leaves a short delay between groups (e.g., `750ms`) to reduce WhatsApp burst/spam risk.
  - Note: if `sock.sendMessage` throws after claiming the slot, delete the uncommitted slot row (or store status) so the next tick can retry once during the grace window.

### 5. Commands & Passive Wish Listener (1 Purpose = 1 File)
1. **`Hoshino-Backend/src/commands/group/birthday.ts`** (`inGroup: true`, `inGroupAccess: "admin"`):
   - Aliases: `["birthday", "bday", "ultah", "birthdayannounce"]`
   - Actions: `on` / `enable` / `1`, `off` / `disable` / `0`, or no arg to check current status + next slot time + today's birthday student(s).
   - Follows exact pattern of `commands/group/welcome.ts` and `commands/group/bot.ts`.
2. **`Hoshino-Backend/src/commands/bluearchive/birthdayclaim.ts`** (`inGroup: true`):
   - Aliases: `["birthdayclaim", "bdayclaim", "hbclaim"]`
   - Target of both **interactive quick-reply button taps** (`extractInteractiveCommandInput`) and manual command usage (`.birthdayclaim hoshino`).
   - Resolves `characterKey` or fuzzy student name against **today's** birthday character list in the agent's timezone.
   - Verifies group has `birthday_announce_enabled = true`, verifies ownership of any variant, executes atomic claim, and replies with celebration/status.
   - *(Optional read-only companion)* **`Hoshino-Backend/src/commands/bluearchive/birthdays.ts`** (`["birthdays", "upcomingbday", "cekultah"]`) — shows today's and next 7 days' birthdays.
3. **Passive Manual Wish Hook (`commandLoader.ts` inside `if (!matchedPrefix)`)**:
   - Guarded tightly: only runs when `isGroup && !isFromBot && groupSettings?.botEnabled && groupSettings?.birthdayAnnounceEnabled`.
   - Fast zero-DB-query pre-filter: checks `WISH_KEYWORD_REGEX.test(body)` **first** so 99.9% of normal group chat messages return immediately with near-zero overhead.
   - If wish keyword matches, checks today's cached birthday list (in-memory) with `detectBirthdayWish(body, todayChars)`.
   - If a birthday character name matches, runs the exact same shared claim handler (`handleBirthdayClaim`) with `claimSource: "manual_wish"`.

### 6. REST API & Frontend Console
- **Backend API (`Hoshino-Backend/src/routes/agents.ts`)**:
  - Extend `PATCH /api/agents/:id/groups/:jid` schema with `birthdayAnnounceEnabled: t.Optional(t.Boolean())`.
  - Expose `birthdayAnnounceEnabled` in `commandRepository.getGroupSettings()` / `getAllGroupSettings()` / `updateGroupSettings()`.
  - Extend `AgentBlueArchiveSettings` & its `GET`/`PATCH` validation schema with `birthdayRewardPyroxenes` (`t.Optional(t.Integer({ minimum: 0 }))`).
- **Frontend (`Hoshino-Frontend/src/`)**:
  - `src/components/settings/settingsTypes.ts`: add `birthdayAnnounceEnabled?: boolean` to `GroupSettingsItem`.
  - `src/components/settings/GroupSettingsTab.tsx`: add `"Birthday Announce"` checkbox toggle next to `Welcome Msg` / `Goodbye Msg` (Sakura pink active color `--color-primary-pink`).
  - `src/types.ts` & `src/components/settings/BlueArchiveSettingsTab.tsx`: add `"Birthday Reward (Pyroxene)"` numeric field (default `600`, hint: `"Default: 600 Pyroxenes (half of 10x pull)"`).

---

## 🛡️ Edge Cases & Guardrails

1. **Duplicate / Variant Students**: Hoshino (`10005`), Hoshino Swimsuit (`10045`), and Hoshino Armed (`10098`, `10099`) collapse into 1 canonical birthday (`characterKey = "takanashi_hoshino"`). Owning **any** variant grants eligibility, claimed **once** per day (no 4x farming!).
2. **Same-Day Multi-Student Birthdays**: E.g. `2/19` (`Hina` & `Kisaki`) — announcement lists both; user owning both may claim 1x for Hina and 1x for Kisaki.
3. **Unknown Birthdays (`"-"`)**: Skipped cleanly by `parseSchaleBirthday`.
4. **Cross-Group Farming Prevention**: Primary key `(agent_id, user_jid, character_key, day_key)` omits `group_jid`, so claiming in Group A blocks claiming again in Group B on the same day.
5. **Race Conditions & Button Double-Tap**: Atomic `INSERT ... ON CONFLICT DO NOTHING` prevents concurrent double-payouts.
6. **JID / LID Consistency**: Always resolve `senseiJid` via `resolveCanonicalSensei` / `gachaRepository.resolveUserJid` (same pattern as `daily.ts`, `gacha.ts`, `quiz.ts`) so `@lid` and `@s.whatsapp.net` cannot claim twice!
7. **Passive Listener Performance & False Positives**: Pre-filter with strict greeting-keyword regex before checking student aliases; require `birthdayAnnounceEnabled === true`.
8. **Bot Disconnect During Slot**: 15-minute grace window handles brief restarts; if bot was offline for hours past the window, that missed slot is skipped instead of spamming late at night.
9. **Reward Balance**: Default `600` Pyroxenes = exact half of default `gachaTenCost` (`1,200`). Dynamic option: we can either store an editable integer (`600`, matching `dailyPyroxenes = 1200`) or compute `Math.floor(gachaTenCost / 2)` when not explicitly overridden. Configurable `birthdayRewardPyroxenes` (default `600`) matches the existing `BlueArchiveSettingsTab` convention cleanly.

---

## 🧪 Verification Plan

- **Unit Tests (`Hoshino-Backend/tests/birthday.test.ts`)**:
  - `parseSchaleBirthday` (`"1/2"`, `"12/31"`, `"-"`, invalid strings).
  - `getBirthdayCharactersForDate` (variant collapsing for Hoshino, multi-character grouping for `2/19` Hina + Kisaki).
  - `detectBirthdayWish` (ID & EN phrases, case-insensitive, word boundaries, false-positive rejection, multi-student wish).
  - `isWithinAnnouncementWindow` (`06:00`, `12:00`, `18:00`, grace window boundary, non-slot hours).
- **Static & Runtime Gates**:
  - Backend: `bun run typecheck`, `bunx biome lint .`, `bun test`.
  - Frontend: `bun run typecheck`, `bun run lint`, `bun run build`.
  - Docs Sync: 1:1 `docs/` notes + MOCs + `search-code.ts --sync` + `resolve-path.ts --audit`.

---

## ✅ Verification Summary (`2027-01-01`)

- **Backend Typecheck (`bun run typecheck`)**: Passed (`0` errors).
- **Backend Lint (`bunx biome lint` on all 15 new/modified files)**: Passed (`0` warnings/errors).
- **Backend Tests (`bun test`)**: **171 pass, 0 fail** (`1,021 expect()` calls across 27 test files, including `tests/birthday.test.ts`).
- **Frontend (`bun run typecheck`, `bun run lint`, `bun run build`)**: Passed (`0` warnings, `0` errors; `dist/` built cleanly).
- **Dynamic Sharp Banner Smoke Test (`generateBirthdayBanner` with live SchaleDB artwork)**:
  - 1 student (`Hoshino`, `1/2`): `1200×630` JPEG (`79 KB`)
  - 2 students (`Hina` & `Kisaki`, `2/19`): `1280×630` JPEG (`119 KB`)
  - 3 students (`Hoshino` + `Hina` + `Kisaki`): `1620×630` JPEG (`166 KB`)
- **Finalized Decisions**:
  - Multi-student same-day birthdays allow claiming **each owned student** (`600 × N`, e.g., `1,200` for 2 owned students).
  - Combined single Sharp banner scales dynamically for `1`, `2`, and `3+` horizontal panels (`imageProcessor.ts` supports both native `sharp` and Android `jimp` + `@resvg/resvg-wasm` fallback).
  - Quick-reply buttons support wishing **1 student**, **Both!** (`all`), or **All (N)!** plus **Upcoming** (`.birthdays`).
  - Added read-only **`.birthdays [days]`** command for today's & upcoming student birthdays (also previewed inside announcements).
