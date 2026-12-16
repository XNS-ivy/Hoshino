---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-16
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt`

**Source**: [HoshinoContainerService.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 430
- **Symbols**: 16

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `HoshinoContainerService` | `class` | [L36-L276](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L36-L276) | Isolated Android ':container' ForegroundService ('dataSync') supervising 'libnode.so' execution, keeping PGlite + Baileys WebSockets alive in the background without sharing V8 process state with UI. |
| `handleMessage` | `fun` | [L55-L82](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L55-L82) | `override fun handleMessage(msg: Message) {` |
| `onBind` | `fun` | [L87-L160](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L87-L160) | `override fun onBind(intent: Intent?): IBinder = serviceMessenger.binder` |
| `onStartCommand` | `fun` | [L89-L160](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L89-L160) | `override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {` |
| `startIsolatedRuntime` | `fun` | [L162-L262](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L162-L262) | `private fun startIsolatedRuntime(` |
| `requestGracefulNodeShutdown` | `fun` | [L264-L275](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L264-L275) | `private fun requestGracefulNodeShutdown(port: Int, controlToken: String) {` |
| `notifyStatus` | `fun` | [L278-L286](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L278-L286) | `private fun notifyStatus(status: ContainerStatus, message: String, nodeActive: Boolean) {` |
| `pushLog` | `fun` | [L288-L295](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L288-L295) | `private fun pushLog(level: ContainerLogLevel, source: String, message: String) {` |
| `broadcastIpc` | `fun` | [L297-L308](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L297-L308) | `private fun broadcastIpc(what: Int, payload: Bundle) {` |
| `onDestroy` | `fun` | [L310-L314](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L310-L314) | `override fun onDestroy() {` |
| `promoteToForeground` | `fun` | [L316-L327](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L316-L327) | `private fun promoteToForeground() {` |
| `buildNotification` | `fun` | [L329-L368](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L329-L368) | `private fun buildNotification(): Notification {` |
| `acquireWakeLock` | `fun` | [L370-L380](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L370-L380) | `private fun acquireWakeLock() {` |
| `releaseWakeLock` | `fun` | [L382-L389](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L382-L389) | `private fun releaseWakeLock() {` |
| `start` | `fun` | [L397-L420](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L397-L420) | `fun start(` |
| `stop` | `fun` | [L422-L427](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L422-L427) | `fun stop(context: Context) {` |
