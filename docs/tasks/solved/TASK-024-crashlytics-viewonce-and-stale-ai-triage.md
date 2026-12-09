---
id: TASK-024
status: solved
priority: P2-urgent
tags: [task, solved, urgent, p2, crashlytics, viewonce, ai, triage, backend]
aliases: [TASK-024, ViewOnce Missing Media Guard and Crashlytics Backlog Triage]
created: 2026-12-08
updated: 2026-12-08
---

# 🧹 `TASK-024` (P2): Harden `viewonce.ts` Missing Media Handling & Triage Stale AI Crashlytics Issues

> **Status**: ✅ Solved (Code & Unit Tests Verified — Awaiting Production Crashlytics Triage)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]
> **Telemetry Source**: Self-Hosted Hoshino Crashlytics (`http://localhost:3040/api/crashlytics`)

## 🔥 Crashlytics Evidence (Snapshot: `2026-12-08`)
4 remaining open Crashlytics issues (**7 occurrences**) from `2026-12-01` – `2026-12-02`:

| Issue ID | Error Type | Count | Source | Message | Last Seen (UTC) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `#5` | `MediaDecryptionError` | `2x` | `/commands/utility/viewonce.ts` | `Failed to unwrap ViewOnce: Error: No valid media URL or directPath present in message` | `2026-12-02T10:21:15Z` |
| `#10` | `AIServiceError` | `3x` | `/commands/bluearchive/hoshino.ts` | `AI Error: Model gemini-3.8-flash returned 503 ... UNAVAILABLE` | `2026-12-02T16:48:35Z` |
| `#3` | `AIServiceError` | `1x` | `/commands/utility/ai.ts` | `AI Error: Model gemini-3.8-flash returned 503 ... UNAVAILABLE` | `2026-12-01T11:09:17Z` |
| `#6` | `CommandTimeoutError` | `1x` | `/commands/utility/ai.ts` | `AI Error: The operation timed out.` | `2026-12-01T18:26:32Z` |

## 🎯 Context & Analysis
1. **ViewOnce Missing `url` / `directPath` (`#5`, retired `viewonce.ts` — see [[tasks/solved/TASK-032-remove-viewonce-and-antiviewonce|TASK-032]])**:
   - When a user invokes `.rvo` / `.viewonce` on a ViewOnce message whose media `url` / `directPath` was stripped or expired by WhatsApp servers, `revealViewOnceMedia()` throws `Error: No valid media URL or directPath present in message`.
   - `viewonce.ts:46` catches this expected WhatsApp state and emits `logger.error()`, which forwards a `MediaDecryptionError` issue to Crashlytics. Expected expired/empty media descriptors should log `logger.warn()` and reply with a clear user hint without polluting Crashlytics error KPIs.
2. **Pre-`6137a58` AI Issues (`#10`, `#3`, `#6`)**:
   - Commit `6137a58` (`fix(ai): add Gemini fallback models, request timeout tuning, and failure cooldown`, `2026-12-02 23:58:25 +0700`) was shipped after all 3 AI Crashlytics events.
   - Zero new `AIServiceError` events have been recorded since `6137a58`. These 3 open issues should be smoke-tested against `.ai` / `.hoshino` and resolved in Crashlytics if confirmed stable.

## 🛠️ Implementation Plan
1. **Guard Expected Media Absence in retired `viewonce.ts`**:
   - Detect `"No valid media URL or directPath"` (and expired WhatsApp media 404/410 states) in `catch`, log with `logger.warn()`, and reply to the user that the ViewOnce media payload is unavailable/expired.
2. **Verify & Triage AI Issues (`#3`, `#6`, `#10`)**:
   - Smoke-test `.ai` and `.hoshino` fallback & cooldown behavior in runtime.
   - Mark `#3`, `#6`, `#10`, and `#5` (once fixed) as `resolved` via [[Hoshino-Backend/routes/crashlytics|Crashlytics API]] (`PATCH /api/crashlytics/issues/:id/status`).

## ✅ Acceptance & Verification Criteria
- [x] `bun run typecheck`, `bunx biome lint .`, and `bun test` pass in `Hoshino-Backend` (including `isExpectedUnavailableViewOnceError` classification tests).
- [x] `viewonce.ts` logs expected missing/expired WhatsApp media locators (`url`/`directPath` stripped, 404/410) at `logger.warn` without emitting Crashlytics errors.
- [ ] Live `.rvo` / `.ai` / `.hoshino` verified on running backend and Crashlytics issues `#5`, `#3`, `#6`, `#10` marked `resolved`.
