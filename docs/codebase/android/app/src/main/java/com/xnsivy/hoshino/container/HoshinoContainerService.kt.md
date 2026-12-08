---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-08
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt`

**Source**: [HoshinoContainerService.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 155
- **Symbols**: 10

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `HoshinoContainerService` | `class` | [L20-L154](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L20-L154) | Android ForegroundService ('dataSync') keeping the self-hosted Hoshino container runtime and local WebSocket/HTTP connections alive when the screen turns off or the app is backgrounded. |
| `onBind` | `fun` | [L23-L45](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L23-L45) | `override fun onBind(intent: Intent?): IBinder? = null` |
| `onStartCommand` | `fun` | [L25-L45](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L25-L45) | `override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {` |
| `onDestroy` | `fun` | [L47-L50](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L47-L50) | `override fun onDestroy() {` |
| `promoteToForeground` | `fun` | [L52-L63](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L52-L63) | `private fun promoteToForeground() {` |
| `buildNotification` | `fun` | [L65-L107](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L65-L107) | `private fun buildNotification(): Notification {` |
| `acquireWakeLock` | `fun` | [L109-L119](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L109-L119) | `private fun acquireWakeLock() {` |
| `releaseWakeLock` | `fun` | [L121-L128](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L121-L128) | `private fun releaseWakeLock() {` |
| `start` | `fun` | [L136-L145](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L136-L145) | `fun start(context: Context) {` |
| `stop` | `fun` | [L147-L152](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt#L147-L152) | `fun stop(context: Context) {` |
