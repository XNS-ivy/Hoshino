---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-29
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt`

**Source**: [HoshinoContainerService.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 455
- **Symbols**: 16

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `HoshinoContainerService` | `class` | [L36-L301](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L36-L301) | Isolated Android ':container' ForegroundService ('dataSync') supervising 'libnode.so' execution, keeping PGlite + Baileys WebSockets alive in the background without sharing V8 process state with UI. |
| `handleMessage` | `fun` | [L61-L88](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L61-L88) | `override fun handleMessage(msg: Message) {` |
| `onBind` | `fun` | [L93-L166](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L93-L166) | `override fun onBind(intent: Intent?): IBinder = serviceMessenger.binder` |
| `onStartCommand` | `fun` | [L95-L166](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L95-L166) | `override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {` |
| `startIsolatedRuntime` | `fun` | [L168-L287](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L168-L287) | `private fun startIsolatedRuntime(` |
| `requestGracefulNodeShutdown` | `fun` | [L289-L300](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L289-L300) | `private fun requestGracefulNodeShutdown(port: Int, controlToken: String) {` |
| `notifyStatus` | `fun` | [L303-L311](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L303-L311) | `private fun notifyStatus(status: ContainerStatus, message: String, nodeActive: Boolean) {` |
| `pushLog` | `fun` | [L313-L320](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L313-L320) | `private fun pushLog(level: ContainerLogLevel, source: String, message: String) {` |
| `broadcastIpc` | `fun` | [L322-L333](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L322-L333) | `private fun broadcastIpc(what: Int, payload: Bundle) {` |
| `onDestroy` | `fun` | [L335-L339](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L335-L339) | `override fun onDestroy() {` |
| `promoteToForeground` | `fun` | [L341-L352](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L341-L352) | `private fun promoteToForeground() {` |
| `buildNotification` | `fun` | [L354-L393](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L354-L393) | `private fun buildNotification(): Notification {` |
| `acquireWakeLock` | `fun` | [L395-L405](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L395-L405) | `private fun acquireWakeLock() {` |
| `releaseWakeLock` | `fun` | [L407-L414](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L407-L414) | `private fun releaseWakeLock() {` |
| `start` | `fun` | [L422-L445](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L422-L445) | `fun start(` |
| `stop` | `fun` | [L447-L452](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L447-L452) | `fun stop(context: Context) {` |
