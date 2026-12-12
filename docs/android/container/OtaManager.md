---
tags: [android, ota, watchdog, rollback, github-releases]
aliases: [OtaManager]
updated: 2026-12-11
---

# 🔄 `OtaManager.kt` — Atomic Slot A/B OTA Updater & 30s Auto-Rollback

> **Source**: [OtaManager.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt)
> **Sibling Spec**: [[android/container/SlotManifest|SlotManifest]]

## Role & Pipeline
1. **`checkLatestRelease(context)`**: Queries `https://api.github.com/repos/<slug>/releases/latest`, fetches `manifest.json`, and checks `BuildConfig.VERSION_CODE >= minNativeVersion`.
2. **`stageAndRolloutLatest(context)`**: Streams `.tar.gz.part`, validates `SHA-256`, extracts purely into inactive `slots/slot_a` or `slots/slot_b` (keeping `pgdata/`, `data/`, `models/` intact), verifies Layer-1 `libnode.so` presence before attempting a boot swap (`OtaPhase.APK_UPGRADE_REQUIRED` when running a JNI-less local build), awaits `:container` process exit via `HoshinoContainerManager.awaitStopAndRestartContainer()`, and polls `/api/system/version` for up to `60s`.
3. **Auto-Rollback & `rollbackToPreviousSlot()`**: Commits active slot only when `dbConnected == true` and matching `bundleVersion` responds cleanly; otherwise restores previous slot and reboots `:container`.
