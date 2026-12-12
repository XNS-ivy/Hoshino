---
tags: [android, container, supervisor, ipc]
aliases: [HoshinoContainerManager, SystemProbeResult]
updated: 2026-12-11
---

# 🧠 `HoshinoContainerManager.kt` — UI-Process Supervisor & IPC Client

> **Source**: [HoshinoContainerManager.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt)
> **Directory MOC**: [[android/container/README|Container Runtime MOC]]

## Role & Scope
Singleton UI-process coordinator managing `StateFlow<ContainerState>`, cross-process `Messenger` binding (`ServiceConnection`) to [[android/container/HoshinoContainerService|HoshinoContainerService]] in `android:process=":container"`, runtime log buffering, theme switching, OTA telemetry updates, and periodic `/api/system/version` probing.

## Core Methods & Types
- `initializeLayout(context)`: Initializes internal storage directories, persisted [[android/container/SlotManifest|SlotManifest]] state, and GGUF model inventory without spawning Node.
- `updateConfig(transform)`, `toggleThemeMode()`, `setThemeMode(mode)`, `updateOtaState(transform)`, `updateLocalLlmPrefs(transform)`: Thread-safe state updaters driving Compose UI and `window.HoshinoAndroid`.
- `startContainer(context)`: Starts and binds `HoshinoContainerService` in `:container` and launches `startHealthMonitorLoop()`.
- `stopContainer(context)` / `restartContainer(context)` / `awaitStopAndRestartContainer(context)`: Requests graceful shutdown (PGlite WAL flush via `/api/system/shutdown`), waits via `ActivityManager` until `:container` exits cleanly (`waitForContainerProcessExit()`), and starts a fresh V8 isolate on restart.
- `probeSystemVersionSync()` / `pollAndApplySystemVersion()` (`SystemProbeResult`): Queries `GET /api/system/version` for live bundle version, database readiness, and local LLM availability.
- `appendLog()` / `clearLogs()`: Maintains bounded container logs fed from `:container` IPC messages and WebView console hooks.
