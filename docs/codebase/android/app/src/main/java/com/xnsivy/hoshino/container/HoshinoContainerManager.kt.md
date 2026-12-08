---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-08
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt`

**Source**: [HoshinoContainerManager.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 413
- **Symbols**: 14

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `HoshinoContainerManager` | `object` | [L38-L412](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L38-L412) | Central lifecycle supervisor for the self-hosted Hoshino Android container. Responsibilities: 1. Provision isolated sandbox directories via [ContainerFilesystemLayout]. 2. Launch bundled ARM64 runtime binaries + backend entrypoint inside [ProcessBuilder] when |
| `initializeLayout` | `fun` | [L60-L70](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L60-L70) | Initializes the container sandbox directories without starting any runtime process. |
| `updateConfig` | `fun` | [L75-L80](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L75-L80) | Updates runtime configuration (mode, ports, remote host URL, or wake-lock setting). |
| `startContainer` | `fun` | [L85-L189](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L85-L189) | Starts the container runtime or verifies connectivity to an existing local/remote endpoint. |
| `stopContainer` | `fun` | [L194-L200](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L194-L200) | Stops the managed child process, health monitor, and updates state to [ContainerStatus.STOPPED]. |
| `restartContainer` | `fun` | [L205-L213](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L205-L213) | Restarts the container cleanly by stopping active processes before re-initializing. |
| `appendLog` | `fun` | [L215-L227](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L215-L227) | `fun appendLog(level: ContainerLogLevel, source: String, message: String) {` |
| `clearLogs` | `fun` | [L229-L231](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L229-L231) | `fun clearLogs() {` |
| `launchBundledProcess` | `fun` | [L233-L321](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L233-L321) | `private fun launchBundledProcess(` |
| `startHealthMonitorLoop` | `fun` | [L323-L343](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L323-L343) | `private fun startHealthMonitorLoop(context: Context) {` |
| `stopInternal` | `fun` | [L345-L360](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L345-L360) | `private fun stopInternal() {` |
| `stopChildProcessLocked` | `fun` | [L362-L376](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L362-L376) | `private fun stopChildProcessLocked() {` |
| `streamProcessOutput` | `fun` | [L378-L394](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L378-L394) | `private suspend fun streamProcessOutput(` |
| `probeHttpHealth` | `fun` | [L396-L411](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L396-L411) | `private suspend fun probeHttpHealth(rawUrl: String): Boolean {` |
