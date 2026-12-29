---
tags: [android, container, foreground-service, ipc, jni]
aliases: [HoshinoContainerService]
updated: 2026-12-29
---

# 🛡️ `HoshinoContainerService.kt` — Process-Isolated `:container` Service

> **Source**: [HoshinoContainerService.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt)
> **Directory MOC**: [[android/container/README|Container Runtime MOC]]

## Role & Scope
Foreground `dataSync` Android `Service` declared with `android:process=":container"` in [AndroidManifest.xml](../../../android/app/src/main/AndroidManifest.xml). Isolating the service in its own OS process ensures clean teardown of Node/V8 and PGlite on container stop or Layer-2 OTA slot switches without crashing or poisoning the main UI process.

## Core Behavior & Methods
- **IPC (`Messenger` + [[android/container/ContainerIpcContract|ContainerIpcContract]])**: Handles client registration via `handleMessage()`, `onBind()`, and pushes live `notifyStatus()` / `pushLog()` frames through `broadcastIpc()`.
- **Runtime Execution (`startIsolatedRuntime()`)**: Launches [[android/container/NodeContainerJni|NodeContainerJni]] (`libnode.so` via `node_bridge.cpp`), tracks `runningSlotName` / `runningBundleVersion` to detect and report stale-isolate slot/version mismatches honestly instead of falsely reporting the requested slot as active, configures persistent `PARTIAL_WAKE_LOCK` (`acquireWakeLock()` / `releaseWakeLock()`), and promotes a sticky foreground notification (`promoteToForeground()`, `buildNotification()`).
- **Graceful Shutdown & `null` Intent Recovery (`requestGracefulNodeShutdown()`, `onStartCommand()`)**: Dispatches authenticated `POST /api/system/shutdown` using `HOSHINO_CONTROL_TOKEN` before tearing down the `:container` OS process so PGlite flushes pending WAL pages cleanly. When Android respawns `:container` with `intent == null` (`START_STICKY`), resolves persisted slot/version from `ContainerFilesystemLayout.loadOtaPersistedState()` and returns `START_NOT_STICKY` if `pendingSlot != null` so active OTA watchdog probes never hit crash-respawn loops.
- **Static Control Companions**: `HoshinoContainerService.start(...)` and `HoshinoContainerService.stop(context)` triggered from [[android/container/HoshinoContainerManager|HoshinoContainerManager]].
