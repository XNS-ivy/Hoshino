---
tags: [moc, android, container, jetpack-compose, memory]
aliases: [Android MOC, Hoshino Android, Android Container]
updated: 2026-12-02
---

# 📱 Hoshino Android Container (`android/`)

> [!NOTE]
> Self-hosted **Kotlin + Jetpack Compose** runtime container shell located at [android/](../../android/). Manages an isolated app-private sandbox filesystem (`filesDir/hoshino-container/`), a persistent `dataSync` foreground service, child-process lifecycle supervision, WebView `@JavascriptInterface` bridging, and a dark-glassmorphism Compose UI matching [[Hoshino-Frontend/README|Hoshino Frontend]].

---

## 🧭 Module Map

```mermaid
graph TD
    ROOT["[[android/README|Hoshino Android]]"]
    APP["HoshinoApplication.kt"]
    MAIN["MainActivity.kt"]
    CONT["[[android/container/README|container/ (Runtime & Service)]]"]
    BRIDGE["[[android/bridge/HoshinoWebBridge|bridge/HoshinoWebBridge.kt]]"]
    UI["[[android/ui/README|ui/ (Compose Theme & Screens)]]"]

    ROOT --> APP
    ROOT --> MAIN
    ROOT --> CONT
    ROOT --> BRIDGE
    ROOT --> UI

    MAIN --> UI
    MAIN --> CONT
    UI --> CONT
    UI --> BRIDGE
    BRIDGE --> CONT
```

---

## 📁 Structure & Memory Index

| Component / Package | Memory Note | Direct Source Link | Architectural Role |
| :--- | :--- | :--- | :--- |
| Gradle & Manifest | — | [build.gradle.kts](../../android/app/build.gradle.kts), [libs.versions.toml](../../android/gradle/libs.versions.toml), [AndroidManifest.xml](../../android/app/src/main/AndroidManifest.xml) | AGP `8.7.2`, Kotlin `2.1.0`, Compose BOM `2025.04.00`, `compileSdk 35`, `minSdk 26`, `dataSync` foreground service & permissions |
| Application & Activity | This MOC | [HoshinoApplication.kt](../../android/app/src/main/java/com/xnsivy/hoshino/HoshinoApplication.kt), [MainActivity.kt](../../android/app/src/main/java/com/xnsivy/hoshino/MainActivity.kt) | Notification channel creation, edge-to-edge dark UI bootstrap, `POST_NOTIFICATIONS` runtime check |
| Container Core (`container/`) | [[android/container/README\|container/README]] | [container/](../../android/app/src/main/java/com/xnsivy/hoshino/container/) | Config, state machine, sandbox directories, process supervisor, HTTP health loop & `HoshinoContainerService` |
| Web Bridge (`bridge/`) | [[android/bridge/HoshinoWebBridge\|HoshinoWebBridge]] | [HoshinoWebBridge.kt](../../android/app/src/main/java/com/xnsivy/hoshino/bridge/HoshinoWebBridge.kt) | Exposes `window.HoshinoAndroid` telemetry & start/stop hooks to WebView |
| Compose UI (`ui/`) | [[android/ui/README\|ui/README]] | [ui/](../../android/app/src/main/java/com/xnsivy/hoshino/ui/) | Dark-glassmorphism M3 theme, `HoshinoAppShell`, `ContainerScreen`, `WebConsoleScreen`, `ContainerLogsScreen` |
| Unit Tests (`test/`) | [[android/container/ContainerConfig\|ContainerConfig]] | [ContainerConfigTest.kt](../../android/app/src/test/java/com/xnsivy/hoshino/container/ContainerConfigTest.kt) | JUnit verification for `ContainerConfig` endpoint & URL resolution |

---

## ⚙️ Entrypoint Details

### `HoshinoApplication`
Source: [HoshinoApplication.kt](../../android/app/src/main/java/com/xnsivy/hoshino/HoshinoApplication.kt)
- **`onCreate(): Unit`**: Invokes `createContainerNotificationChannel()` on startup.
- **`createContainerNotificationChannel(): Unit`**: No-op below API 26 (`Build.VERSION_CODES.O`); creates `NotificationManager.IMPORTANCE_LOW` notification channel using `R.string.container_notification_channel_id`, `R.string.container_notification_channel_name`, and `R.string.container_notification_channel_description` with `setShowBadge(false)`.

### `MainActivity`
Source: [MainActivity.kt](../../android/app/src/main/java/com/xnsivy/hoshino/MainActivity.kt)
- Extends `ComponentActivity`.
- Registers `ActivityResultContracts.RequestPermission()` launcher (`notificationPermissionLauncher`) tracking `pendingServiceStart` so if `POST_NOTIFICATIONS` is requested on Android 13+ (`Build.VERSION_CODES.TIRAMISU`), service startup still completes via `HoshinoContainerService.start(this)` regardless of grant/denial (logging a `WARN` entry when denied).
- **`onCreate(savedInstanceState: Bundle?)`**:
  1. Calls `enableEdgeToEdge` with `SystemBarStyle.dark(Color.TRANSPARENT)`.
  2. Initializes sandbox directory layout via `HoshinoContainerManager.initializeLayout(applicationContext)`.
  3. Mounts `HoshinoTheme { HoshinoAppShell(...) }` wiring `onStartContainer`, `onStopContainer`, and `onRestartContainer`.

---

## 🚦 Verification Status
> [!IMPORTANT]
> The Windows development host has no installed JDK, Android SDK, or Gradle CLI. All Kotlin, Gradle KTS, and XML files were authored and cross-checked statically, awaiting Gradle sync and Android instrumentation verification inside Android Studio.
