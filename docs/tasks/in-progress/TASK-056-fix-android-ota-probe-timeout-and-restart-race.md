---
id: TASK-056
status: in_progress
tags: [task, in-progress, android, ota, container]
aliases: [TASK-056, Fix Android OTA 60s Probe Timeout & Restart Race]
created: 2026-12-29
updated: 2026-12-29
---

# 🔄 `TASK-056`: Fix Android OTA `v2.7.0` 60s Probe Timeout & `:container` Restart Race (`v2.7.1`)

> **Status**: 🔄 In Progress
> **Stage Hub**: [[tasks/in-progress/README|In-Progress Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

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

## 🧠 Root Causes & Fixes
1. **`:container` Stop/Start Race (`4s` wait < `5s` backend `forceExitTimer`)**:
   - Extend `waitForContainerProcessExit()` to `6_500ms` and force-kill the stale `:container` PID if it refuses to exit before dispatching the new slot boot.
   - Track `runningSlotName` / `runningBundleVersion` in `HoshinoContainerService` so an already-started old V8 isolate reports an explicit mismatch error instead of falsely claiming the new slot is active.
2. **Aggressive `1500ms` Probe Timeout & Concurrent Polling**:
   - Introduce `probeSystemVersionDetailed()` (`connectTimeout = 2_000ms`, `readTimeout = 4_000ms`, configurable `5_000ms` for OTA watchdog) returning HTTP status/error diagnostics.
   - Pause background `startHealthMonitorLoop()` and skip warmup polling while `OtaManager` is swapping/probing so single-threaded PGlite WASM is never flooded during cold boot.
   - Bump `OtaManager` watchdog from `60s` (`1s` poll) to `120s` (`2s` poll) and log state transitions + final failure reason on rollback.
3. **Release Bump (`ota-v2.7.1`, `versionCode = 3`)**:
   - Bump `android/app/build.gradle.kts`, `.github/workflows/release-android-ota.yml`, and `Hoshino-Backend/scripts/build-android-bundle.ts` to `2.7.1` (`versionCode = 3`) so Android upgrades cleanly over `2.7.0`.

## 🛡️ Edge Cases & Guardrails
- Preserve `minNativeVersion = 1` in the Layer-2 manifest so older APKs remain eligible for OTA checks.
- Do not commit unrelated pre-existing uncommitted changes in `Hoshino-Backend/src/commands/`.
