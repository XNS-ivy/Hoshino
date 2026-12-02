---
tags: [android, container, state]
aliases: [ContainerState, ContainerStatus, ContainerDirectoriesSnapshot]
updated: 2026-12-02
---

# 📊 `ContainerState.kt` — State Machine, Logs & Directory Snapshot Models

> **Source**: [ContainerState.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerState.kt)

---

## 📋 Exports & Data Contracts

### `enum class ContainerStatus`
- `STOPPED` | `INITIALIZING` | `RUNNING` | `ERROR`

### `enum class ContainerLogLevel`
- `INFO` | `WARN` | `ERROR` | `STDOUT`

### `data class ContainerLogEntry`
- `id: Long`, `timestamp: String`, `level: ContainerLogLevel`, `source: String`, `message: String`

### `data class ContainerDirectoriesSnapshot`
Holds absolute paths for all 8 sandbox paths (`containerRootPath`, `rootfsPath`, `runtimePath`, `backendPath`, `frontendPath`, `pgDataPath`, `tmpPath`, `logsPath`) plus payload inspection flags populated by [[android/container/ContainerFilesystemLayout|ContainerFilesystemLayout]]:
- `runtimeBinaryDetected: Boolean`
- `backendEntryDetected: Boolean`
- `frontendDistDetected: Boolean`
- `runtimeBinaryName: String?`

### `data class ContainerState`
Emitted by [[android/container/HoshinoContainerManager|HoshinoContainerManager]] via `StateFlow<ContainerState>`:
- `status: ContainerStatus = ContainerStatus.STOPPED`
- `statusMessage: String = "Container stopped"`
- `activePid: Long? = null`
- `startedAtEpochMs: Long? = null`
- `backendReachable: Boolean = false`
- `attachedToExternalDaemon: Boolean = false`
- `config: ContainerConfig = ContainerConfig()`
- `directories: ContainerDirectoriesSnapshot = ContainerDirectoriesSnapshot()`
- `logs: List<ContainerLogEntry> = emptyList()`
