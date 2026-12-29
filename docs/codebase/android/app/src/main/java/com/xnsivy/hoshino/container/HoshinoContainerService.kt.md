---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-29
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt`

**Source**: [HoshinoContainerService.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 467
- **Symbols**: 16

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `HoshinoContainerService` | `class` | [L36-L313](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L36-L313) | Isolated Android ':container' ForegroundService ('dataSync') supervising 'libnode.so' execution, keeping PGlite + Baileys WebSockets alive in the background without sharing V8 process state with UI. |
| `handleMessage` | `fun` | [L61-L88](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L61-L88) | `override fun handleMessage(msg: Message) {` |
| `onBind` | `fun` | [L93-L178](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L93-L178) | `override fun onBind(intent: Intent?): IBinder = serviceMessenger.binder` |
| `onStartCommand` | `fun` | [L95-L178](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L95-L178) | `override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {` |
| `startIsolatedRuntime` | `fun` | [L180-L299](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L180-L299) | `private fun startIsolatedRuntime(` |
| `requestGracefulNodeShutdown` | `fun` | [L301-L312](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L301-L312) | `private fun requestGracefulNodeShutdown(port: Int, controlToken: String) {` |
| `notifyStatus` | `fun` | [L315-L323](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L315-L323) | `private fun notifyStatus(status: ContainerStatus, message: String, nodeActive: Boolean) {` |
| `pushLog` | `fun` | [L325-L332](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L325-L332) | `private fun pushLog(level: ContainerLogLevel, source: String, message: String) {` |
| `broadcastIpc` | `fun` | [L334-L345](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L334-L345) | `private fun broadcastIpc(what: Int, payload: Bundle) {` |
| `onDestroy` | `fun` | [L347-L351](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L347-L351) | `override fun onDestroy() {` |
| `promoteToForeground` | `fun` | [L353-L364](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L353-L364) | `private fun promoteToForeground() {` |
| `buildNotification` | `fun` | [L366-L405](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L366-L405) | `private fun buildNotification(): Notification {` |
| `acquireWakeLock` | `fun` | [L407-L417](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L407-L417) | `private fun acquireWakeLock() {` |
| `releaseWakeLock` | `fun` | [L419-L426](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L419-L426) | `private fun releaseWakeLock() {` |
| `start` | `fun` | [L434-L457](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L434-L457) | `fun start(` |
| `stop` | `fun` | [L459-L464](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L459-L464) | `fun stop(context: Context) {` |
