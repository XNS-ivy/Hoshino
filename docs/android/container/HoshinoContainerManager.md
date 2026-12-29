---
tags: [android, container, supervisor, ipc]
aliases: [HoshinoContainerManager, SystemProbeResult]
updated: 2026-12-29
---

# 🧠 `HoshinoContainerManager.kt` — UI-Process Supervisor & IPC Client

> **Source**: [HoshinoContainerManager.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt)
> **Directory MOC**: [[android/container/README|Container Runtime MOC]]

## Role & Scope
Singleton UI-process coordinator managing `StateFlow<ContainerState>`, cross-process `Messenger` binding (`ServiceConnection`) to [[android/container/HoshinoContainerService|HoshinoContainerService]] in `android:process=":container"`, runtime log buffering, theme switching, OTA telemetry updates, and periodic `/api/system/version` probing.

## Core Methods & Types
- `initializeLayout(context)`: Initializes internal storage directories, persisted [[android/container/SlotManifest|SlotManifest]] state, and GGUF model inventory without spawning Node.
- `updateConfig(transform)`, `toggleThemeMode()`, `setThemeMode(mode)`, `updateOtaState(transform)`, `updateLocalLlmPrefs(transform)`: Thread-safe state updaters driving Compose UI and `window.HoshinoAndroid`.
- `startContainer(context, slotOverride, versionOverride, skipWarmupPoll)`: Starts and binds `HoshinoContainerService` in `:container` and launches `startHealthMonitorLoop()` (pausing background polls during `OtaPhase.SWAPPING` / `OtaPhase.PROBING` so single-threaded PGlite WASM is never saturated).
- `stopContainer(context)` / `restartContainer(context)` / `awaitStopAndRestartContainer(context, slotOverride, versionOverride, skipWarmupPoll)`: Requests graceful shutdown (PGlite WAL flush via `/api/system/shutdown`), waits up to `6.5s` (exceeding backend's `5s` `forceExitTimer`) via `ActivityManager`, force-kills stale `:container` PIDs via `Process.killProcess()` if still alive, and starts a fresh V8 isolate.
- `probeSystemVersionSync()` / `probeSystemVersionDetailed()` / `pollAndApplySystemVersion()` (`SystemProbeResult`, `SystemProbeOutcome`): Queries `GET /api/system/version` (`connectTimeout = 2s`, `readTimeout = 4s`, configurable) returning HTTP status / error diagnostics on failure alongside bundle version, database readiness, and local LLM availability.
- `appendLog()` / `clearLogs()`: Maintains bounded container logs fed from `:container` IPC messages and WebView console hooks.
