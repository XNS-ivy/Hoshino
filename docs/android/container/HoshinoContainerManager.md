---
tags: [android, container, supervisor, process-manager]
aliases: [HoshinoContainerManager]
updated: 2026-12-02
---

# 🧠 `HoshinoContainerManager.kt` — Container Supervisor & Process Lifecycle Engine

> **Source**: [HoshinoContainerManager.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt)

---

## 🎯 Architectural Role
Singleton supervisor (`object HoshinoContainerManager`) coordinating Hoshino's sandbox initialization, runtime configuration updates, bundled child process execution via `ProcessBuilder`, companion/remote HTTP health probes, and a bounded (`MAX_LOG_ENTRIES = 250`) log buffer exposed over `state: StateFlow<ContainerState>`. Uses `SupervisorJob() + Dispatchers.IO` and `lifecycleMutex` to serialize start/stop/restart transitions.

---

## 🔧 Public API

| Function | Signature | Behavior |
| :--- | :--- | :--- |
| `state` | `val state: StateFlow<ContainerState>` | Reactive stream consumed by [[android/ui/README\|Compose UI]] and [[android/bridge/HoshinoWebBridge\|HoshinoWebBridge]] |
| `initializeLayout` | `fun initializeLayout(context: Context)` | Ensures sandbox folders exist via [[android/container/ContainerFilesystemLayout\|ContainerFilesystemLayout]] without booting a process; updates `directories` snapshot and logs sandbox root |
| `updateConfig` | `fun updateConfig(transform: (ContainerConfig) -> ContainerConfig)` | Atomically mutates `config` inside `_state` |
| `startContainer` | `fun startContainer(context: Context)` | Guarded by `lifecycleMutex` (no-op if `INITIALIZING`):<br>1. `REMOTE_HOST`: probes `config.resolveBackendBaseUrl()`; transitions to `RUNNING` or `ERROR`.<br>2. `LOCAL_CONTAINER`: checks `runtime/` + `backend/` payloads (`launchBundledProcess`), falling back to probing `http://127.0.0.1:<backendPort>` for a companion daemon, or enters `ERROR` listing missing artifacts. |
| `stopContainer` | `fun stopContainer()` | Acquires `lifecycleMutex` and calls `stopInternal()` |
| `restartContainer` | `fun restartContainer(context: Context)` | Runs `stopInternal()` under `lifecycleMutex` then invokes `startContainer(appContext)` |
| `appendLog` | `fun appendLog(level: ContainerLogLevel, source: String, message: String)` | Appends timestamped `HH:mm:ss` entry to log ring buffer (caps at 250 items) |
| `clearLogs` | `fun clearLogs()` | Empties `logs` in `_state` |

---

## ⚙️ Internal Supervisors & Error Handling

- **`launchBundledProcess(context, runtimeFile, backendFile, config)`**: Marks executable (`setExecutable(true, true)`), builds env via `buildContainerEnv`, spawns child process via `ProcessBuilder` with working dir `backendDir`, captures PID (`process.pid()` on API 26+), streams `inputStream` (`STDOUT`) and `errorStream` (`ERROR`), and awaits process exit to transition state back to `STOPPED`/`ERROR`.
- **`startHealthMonitorLoop(context)`**: Polls HTTP health every `HEALTH_POLL_INTERVAL_MS = 2500L` and refreshes `directories` snapshot while `status == ContainerStatus.RUNNING`.
- **`probeHttpHealth(rawUrl): Boolean`**: `HttpURLConnection` `GET` with 1500ms connect/read timeouts; returns `true` for status codes `200..499`, `false` on exceptions/timeouts.
