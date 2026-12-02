---
tags: [android, container, service, foreground-service]
aliases: [HoshinoContainerService]
updated: 2026-12-02
---

# 🛡️ `HoshinoContainerService.kt` — Persistent Foreground Supervisor

> **Source**: [HoshinoContainerService.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt)

---

## 🎯 Architectural Role
Runs as an Android `Service` declared with `android:foregroundServiceType="dataSync"` inside [AndroidManifest.xml](../../../android/app/src/main/AndroidManifest.xml) so WhatsApp WebSocket sessions (`baileys`) and local HTTP ports stay alive when backgrounded or locked.

---

## 🔧 Lifecycle & Companion API

| Method | Signature | Behavior |
| :--- | :--- | :--- |
| `onBind` | `override fun onBind(intent: Intent?): IBinder?` | Returns `null` (started service model) |
| `onStartCommand` | `override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int` | Handles `ACTION_START` (`promoteToForeground()`, acquires `PARTIAL_WAKE_LOCK` `"Hoshino:ContainerWakeLock"` if `config.acquireWakeLock` is enabled, invokes `HoshinoContainerManager.startContainer(applicationContext)`, returns `START_STICKY`) and `ACTION_STOP` (calls `stopContainer()`, releases wake-lock, `stopForeground(STOP_FOREGROUND_REMOVE)`, `stopSelf()`, returns `START_NOT_STICKY`) |
| `onDestroy` | `override fun onDestroy()` | Ensures `releaseWakeLock()` runs cleanly |
| `promoteToForeground` | `private fun promoteToForeground()` | Starts foreground with `NOTIFICATION_ID = 3040` (`ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC` on API 29+) |
| `buildNotification` | `private fun buildNotification(): Notification` | Displays current mode target (`127.0.0.1:<port>` or remote URL), tap-to-open `MainActivity`, and inline `"Stop"` notification action |
| `acquireWakeLock` / `releaseWakeLock` | Private helpers | Acquires non-reference-counted `PARTIAL_WAKE_LOCK` (`WAKELOCK_TIMEOUT_MS = 12h`) and releases safely via `runCatching` |
| `Companion.start` | `fun start(context: Context)` | Dispatches `ACTION_START` via `startForegroundService` on API 26+ or `startService` on older versions |
| `Companion.stop` | `fun stop(context: Context)` | Dispatches `ACTION_STOP` intent via `startService` |
