---
id: TASK-056
status: solved
tags: [task, solved, android, ota, container]
aliases: [TASK-056, Fix Android OTA 60s Probe Timeout & Restart Race]
created: 2026-12-29
updated: 2026-12-29
---

# ✅ `TASK-056`: Fix Android OTA `v2.7.0` 60s Probe Timeout & `:container` Restart Race (`v2.7.1`)

> **Status**: ✅ Solved (Awaiting User Runtime Verification)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Scope
- Fix the Layer-2 OTA rollout timeout (`60s health probe timed out on slot_x v2.7.0`) observed on Android after verifying `ota-v2.7.0` `backend.mjs` itself boots cleanly on Node `v18.20.4` (including non-ICU simulation and upgrade over `v2.5.0` `pgdata`).
- Eliminate the `:container` stop/start race, harden `/api/system/version` probing with clear failure diagnostics, extend the OTA health watchdog to `120s`, and publish Android release `ota-v2.7.1` (`versionCode = 3`).

## 🧩 Related Modules
- [[android/container/HoshinoContainerManager|HoshinoContainerManager.kt]]
- [[android/container/HoshinoContainerService|HoshinoContainerService.kt]]
- [[android/container/OtaManager|OtaManager.kt]]
- [[android/ui/README|OtaRolloutSheet.kt]]
- [build.gradle.kts](../../../android/app/build.gradle.kts)
- [release-android-ota.yml](../../../.github/workflows/release-android-ota.yml)
- [build-android-bundle.ts](../../../Hoshino-Backend/scripts/build-android-bundle.ts)

## ✅ Implemented Fixes
1. **`:container` Stop/Start Race (`4s` wait < `5s` backend `forceExitTimer`)**:
   - Extended `waitForContainerProcessExit()` to `6_500ms` and added stale `:container` PID force-kill fallback (`Process.killProcess(stalePid)`) before launching the new slot.
   - Extracted `startContainerInternal()` so `awaitStopAndRestartContainer()` awaits dispatch cleanly before `OtaManager` begins probing.
   - Tracked `runningSlotName` / `runningBundleVersion` in `HoshinoContainerService` so an already-started old V8 isolate reports an explicit mismatch error instead of falsely claiming the new slot is active.
2. **Aggressive `1500ms` Probe Timeout & Concurrent Polling**:
   - Added `probeSystemVersionDetailed()` (`connectTimeout = 2_000ms`, `readTimeout = 4_000ms`, `5_000ms` for OTA watchdog) returning HTTP status/error diagnostics.
   - Paused background `startHealthMonitorLoop()` and added `skipWarmupPoll = true` while `OtaManager` is swapping/probing so single-threaded PGlite WASM is never flooded during cold boot.
   - Raised `OtaManager` watchdog from `60s` (`1s` poll) to `120s` (`2s` poll), updated `OtaRolloutSheet.kt` step 5 label, and included the last probe failure summary on rollback.
   - Updated `performRollback()` to use `awaitStopAndRestartContainer()`.
3. **Release Published (`ota-v2.7.1`, `versionCode = 3`)**:
   - Commit `1687f62` pushed to `main` and tagged `ota-v2.7.1`.
   - GitHub Actions run `52450073021` passed (`Package Layer-2 OTA Bundle & Manifest`, `Build Layer-1 Native Android APK` incl. `testDebugUnitTest assembleRelease`, and `Publish GitHub Release`).

## ✅ Follow-Up Root Cause Found Live on `V2322` (`ota-v2.7.2`, `versionCode = 4`)
- Live ADB `logcat` on the connected `V2322` device exposed the fatal `nodejs-mobile v18.20.4` (non-ICU) parse/link crash hidden under tag `nodejs`:
  `SyntaxError: Invalid regular expression: /[\p{Cc}\p{Zl}\p{Zp}]/: Invalid property name in character class`
  (`2` occurrences inside the CI-resolved dependency bundle around `hookStatsRecorder`, crashing V8 before `androidShim.ts` or `app.listen(3040)` executes).
- Added `sanitizeNonIcuUnicodeRegexes()` in [build-android-bundle.ts](../../../Hoshino-Backend/scripts/build-android-bundle.ts) rewriting `/[\p{Cc}\p{Zl}\p{Zp}]/gu` → `/[\u0000-\u001F\u007F-\u009F\u2028\u2029]/g` with a build-time guard rejecting unhandled `\p{Cc|Zl|Zp}` regex literals.
- Updated `HoshinoContainerService.onStartCommand()` so `intent == null` (`START_STICKY` respawn after crash) reads persisted OTA state and avoids crash-respawn loops when `pendingSlot != null`.
- Bumped `versionCode = 4` / `versionName = "2.7.2"` in [build.gradle.kts](../../../android/app/build.gradle.kts), [release-android-ota.yml](../../../.github/workflows/release-android-ota.yml), and [build-android-bundle.ts](../../../Hoshino-Backend/scripts/build-android-bundle.ts).

## 🛡️ Edge Cases & Guardrails
- Preserved `minNativeVersion = 1` in the Layer-2 manifest so older APKs remain eligible for OTA checks.
- Did not touch or commit unrelated pre-existing uncommitted changes in `Hoshino-Backend/src/commands/`.
