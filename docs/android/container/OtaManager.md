---
tags: [android, ota, watchdog, rollback, github-releases]
aliases: [OtaManager]
updated: 2026-12-29
---

# 🔄 `OtaManager.kt` — Atomic Slot A/B OTA Updater & 120s Auto-Rollback

> **Source**: [OtaManager.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt)
> **Sibling Spec**: [[android/container/SlotManifest|SlotManifest]]

## Role & Pipeline
1. **`checkLatestRelease(context)`**: Queries `https://api.github.com/repos/<slug>/releases/latest`, fetches `manifest.json`, and checks `BuildConfig.VERSION_CODE >= minNativeVersion`.
2. **`stageAndRolloutLatest(context)`**: Streams `.tar.gz.part`, validates `SHA-256`, extracts purely into inactive `slots/slot_a` or `slots/slot_b` (keeping `pgdata/`, `data/`, `models/` intact), verifies Layer-1 `libnode.so` presence before attempting a boot swap (`OtaPhase.APK_UPGRADE_REQUIRED` when running a JNI-less local build), awaits `:container` process exit via `HoshinoContainerManager.awaitStopAndRestartContainer(..., skipWarmupPoll = true)` (with 6.5s graceful wait + stale PID kill fallback), and polls `/api/system/version` every `2s` for up to `120s` (`readTimeout = 5s`) via `probeSystemVersionDetailed()`, logging state transitions (`OtaWatchdog`).
3. **Auto-Rollback & `rollbackToPreviousSlot()`**: Commits active slot only when `dbConnected == true` and matching `bundleVersion` responds cleanly; otherwise records the last observed probe error summary, restores previous slot, and reboots `:container` cleanly via `awaitStopAndRestartContainer()`.
