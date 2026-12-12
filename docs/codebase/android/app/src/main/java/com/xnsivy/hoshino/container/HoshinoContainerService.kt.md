---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-12
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt`

**Source**: [HoshinoContainerService.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 417
- **Symbols**: 16

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `HoshinoContainerService` | `class` | [L35-L263](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L35-L263) | Isolated Android ':container' ForegroundService ('dataSync') supervising 'libnode.so' execution, keeping PGlite + Baileys WebSockets alive in the background without sharing V8 process state with UI. |
| `handleMessage` | `fun` | [L53-L80](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L53-L80) | `override fun handleMessage(msg: Message) {` |
| `onBind` | `fun` | [L85-L155](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L85-L155) | `override fun onBind(intent: Intent?): IBinder = serviceMessenger.binder` |
| `onStartCommand` | `fun` | [L87-L155](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L87-L155) | `override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {` |
| `startIsolatedRuntime` | `fun` | [L157-L249](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L157-L249) | `private fun startIsolatedRuntime(` |
| `requestGracefulNodeShutdown` | `fun` | [L251-L262](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L251-L262) | `private fun requestGracefulNodeShutdown(port: Int, controlToken: String) {` |
| `notifyStatus` | `fun` | [L265-L273](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L265-L273) | `private fun notifyStatus(status: ContainerStatus, message: String, nodeActive: Boolean) {` |
| `pushLog` | `fun` | [L275-L282](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L275-L282) | `private fun pushLog(level: ContainerLogLevel, source: String, message: String) {` |
| `broadcastIpc` | `fun` | [L284-L295](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L284-L295) | `private fun broadcastIpc(what: Int, payload: Bundle) {` |
| `onDestroy` | `fun` | [L297-L301](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L297-L301) | `override fun onDestroy() {` |
| `promoteToForeground` | `fun` | [L303-L314](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L303-L314) | `private fun promoteToForeground() {` |
| `buildNotification` | `fun` | [L316-L355](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L316-L355) | `private fun buildNotification(): Notification {` |
| `acquireWakeLock` | `fun` | [L357-L367](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L357-L367) | `private fun acquireWakeLock() {` |
| `releaseWakeLock` | `fun` | [L369-L376](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L369-L376) | `private fun releaseWakeLock() {` |
| `start` | `fun` | [L384-L407](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L384-L407) | `fun start(` |
| `stop` | `fun` | [L409-L414](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L409-L414) | `fun stop(context: Context) {` |
