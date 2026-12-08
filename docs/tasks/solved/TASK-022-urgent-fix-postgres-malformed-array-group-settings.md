---
id: TASK-022
status: solved
priority: P0-urgent
tags: [task, solved, urgent, p0, crashlytics, postgres, backend, groups]
aliases: [TASK-022, Fix Postgres malformed array literal in updateGroupSettings]
created: 2026-12-08
updated: 2026-12-08
---

# 🚨 `TASK-022` (P0 Urgent): Fix `PostgresError: malformed array literal: ""` in `updateGroupSettings()`

> **Status**: ✅ Solved (Code & DB Verified — Awaiting Production Crashlytics Resolution)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]
> **Telemetry Source**: Self-Hosted Hoshino Crashlytics (`http://localhost:3040/api/crashlytics`)

## 🔥 Crashlytics Evidence (Snapshot: `2026-12-08`)
5 open Crashlytics issues (**9 occurrences** on `2026-12-05`) fail with the exact same database error across both WhatsApp group commands and Web Dashboard HTTP endpoints:

| Issue ID | Platform | Count | Source / Endpoint | Message | Last Seen (UTC) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `#15` | `command` | `3x` | `/services/commandLoader.ts` | `[agent_nay] Error executing command "bot": malformed array literal: ""` | `2026-12-05T05:42:09Z` |
| `#20` | `command` | `1x` | `/services/commandLoader.ts` | `[agent_nay] Error executing command "listen": malformed array literal: ""` | `2026-12-05T04:04:56Z` |
| `#19` | `http` (`500`) | `3x` | `PATCH /api/agents/agent_nay/groups/120363425524351614%40g.us` | `Failed to update group settings: PostgresError: malformed array literal: ""` | `2026-12-05T04:05:19Z` |
| `#18` | `http` (`500`) | `1x` | `PATCH /api/agents/agent_nay/groups/120363047125534660%40g.us` | `Failed to update group settings: PostgresError: malformed array literal: ""` | `2026-12-05T04:04:20Z` |
| `#17` | `http` (`500`) | `1x` | `PATCH /api/agents/agent_nay/groups/120363044335961952%40g.us` | `Failed to update group settings: PostgresError: malformed array literal: ""` | `2026-12-05T04:04:17Z` |

### Blast Radius
Every WhatsApp command and Dashboard API that calls `commandRepository.updateGroupSettings()` fails whenever `toxicWords` resolves to `[]` (the default for all groups without custom toxic words):
- `.bot`, `.listen`, `.enablebot`, `.disablebot` ([[Hoshino-Backend/commands/group/bot|bot.ts]])
- `.welcome`, `.setwelcome`, `.goodbye`, `.setgoodbye`, `.antilink`, `.antiviewonce`, `.antitoxic`, `.cooldown`
- Dashboard Group Settings (`PATCH /api/agents/:id/groups/:jid` in [[Hoshino-Backend/routes/agents|agents.ts]])

## 🎯 Verified Root Cause
In [[Hoshino-Backend/repositories/command.repository|command.repository.ts]] (`updateGroupSettings`, lines 484–548):
- `toxicWords` resolves to `string[]` (defaulting to `current.toxicWords ?? []`).
- The SQL query interpolates `${toxicWords}` directly into `INSERT INTO public.agent_group_settings (..., toxic_words, ...) VALUES (..., ${toxicWords}, ...)`.
- Verified directly on runtime `Bun 1.3.14` (`Bun.SQL`): passing an empty JS array `[]` directly into a tagged template (`SELECT ${[]}::text[]`) serializes as `""`, causing PostgreSQL to reject the query with `PostgresError: malformed array literal: ""`.
- By contrast, other repositories in this codebase (`auth.ts` lines 264–267 and `gacha.repository.ts` lines 1434–1440) explicitly format arrays into PostgreSQL array literals (`{...}`) cast with `::text[]` / `::int[]`.

## 🛠️ Implementation Plan
1. **Fix Array Serialization in [[Hoshino-Backend/repositories/command.repository|command.repository.ts]]**:
   - Add a helper (e.g. `toPgTextArrayLiteral(values: string[]): string`) that escapes `\` and `"` inside each item and formats `{...}` (returning `"{}"` for `[]`), and bind `${toxicWordsLiteral}::text[]` in `updateGroupSettings()`.
   - Audit all remaining `sql\`...\`` queries across `Hoshino-Backend/src/repositories/` and `Hoshino-Backend/src/services/` for any direct JS array interpolation into `TEXT[]` / `INT[]` parameters.
2. **Add Regression Unit Test**:
   - Add tests verifying `toPgTextArrayLiteral([]) === "{}"` and proper escaping for quotes/commas/backslashes, plus an integration/DB test for `updateGroupSettings()` with empty and populated `toxicWords`.
3. **Resolve Crashlytics Issues**:
   - After deploying and verifying `.bot on` / `.bot off` and `PATCH /api/agents/:id/groups/:jid`, resolve issues `#15`, `#17`, `#18`, `#19`, `#20` via `PATCH /api/crashlytics/issues/:id/status`.

## ✅ Acceptance & Verification Criteria
- [x] `bun run typecheck` and `bunx biome lint .` pass in `Hoshino-Backend`.
- [x] `bun test` passes (`57` tests across `12` suites) including `toPgTextArrayLiteral` tests in `tests/urgentCrashlyticsFixes.test.ts`.
- [x] `updateGroupSettings()` verified against local PostgreSQL with `toxicWords: []` and escaped special characters (`["spam","bad\"word","a\\b"]`).
- [ ] Live `.bot` / `.listen` and Dashboard Group Settings `PATCH` verified on running backend without `PostgresError`.
- [ ] Crashlytics issues `#15`, `#17`, `#18`, `#19`, `#20` marked `resolved` on running instance.
