---
tags: [moc, android, container, jetpack-compose, memory]
aliases: [Android MOC, Hoshino Android, Android Container]
updated: 2026-12-14
---

# 📱 Hoshino Android Container (`android/`)

> [!NOTE]
> Self-hosted **Kotlin + Jetpack Compose** runtime container shell located at [android/](../../android/), with target UI blueprint in [designs/android.figcraft](../../designs/android.figcraft) (aligned to the WebUI Sharp Parallelogram System & Blueprint VFX). Manages an isolated app-private sandbox filesystem (`filesDir/hoshino-container/`), `:container` foreground service isolation, Layer-2 Slot A/B OTA updates, built-in `llama.cpp` JNI local inference (`127.0.0.1:8081`), WebView `@JavascriptInterface` bridging, and a Sakura Pink Sharp Parallelogram Compose UI matching [[Hoshino-Frontend/README|Hoshino Frontend]].

---

## 🧭 Module Map

```mermaid
graph TD
    ROOT["[[android/README|Hoshino Android]]"]
    APP["HoshinoApplication.kt"]
    MAIN["MainActivity.kt"]
    CONT["[[android/container/README|container/ (Runtime & OTA)]]"]
    LLM["[[android/llm/README|llm/ (Local llama.cpp & Triage)]]"]
    BRIDGE["[[android/bridge/HoshinoWebBridge|bridge/HoshinoWebBridge.kt]]"]
    UI["[[android/ui/README|ui/ (Compose Theme & Screens)]]"]

    ROOT --> APP
    ROOT --> MAIN
    ROOT --> CONT
    ROOT --> LLM
    ROOT --> BRIDGE
    ROOT --> UI

    MAIN --> UI
    MAIN --> CONT
    UI --> CONT
    UI --> LLM
    UI --> BRIDGE
    BRIDGE --> CONT
    CONT --> LLM
```

---

## 📁 Structure & Memory Index

| Component / Package | Memory Note | Direct Source Link | Architectural Role |
| :--- | :--- | :--- | :--- |
| Gradle, Manifest & NDK | — | [build.gradle.kts](../../android/app/build.gradle.kts), [libs.versions.toml](../../android/gradle/libs.versions.toml), [AndroidManifest.xml](../../android/app/src/main/AndroidManifest.xml), [CMakeLists.txt](../../android/app/src/main/cpp/CMakeLists.txt), [node_bridge.cpp](../../android/app/src/main/cpp/node_bridge.cpp), [llama_jni.cpp](../../android/app/src/main/cpp/llama_jni.cpp) | AGP `8.7.2`, Kotlin `2.1.0`, Compose BOM `2025.04.00`, `compileSdk 35`, `minSdk 26`, persistent `hoshinoRelease` keystore signing (`isMinifyEnabled = false`), `:container` isolation, `libnode.so` `dlopen` bridge & `llama.cpp` JNI (`hoshino_llama_jni`) |
| Application & Activity | This MOC | [HoshinoApplication.kt](../../android/app/src/main/java/com/xnsivy/hoshino/HoshinoApplication.kt), [MainActivity.kt](../../android/app/src/main/java/com/xnsivy/hoshino/MainActivity.kt) | Notification channel creation, `onTrimMemory` GGUF unload, edge-to-edge Dark/Light Sharp UI bootstrap & `POST_NOTIFICATIONS` runtime check |
| Container Core (`container/`) | [[android/container/README\|container/README]] | [container/](../../android/app/src/main/java/com/xnsivy/hoshino/container/) | Config, `:container` IPC (`Messenger` + JNI), Slot A/B OTA updater (`OtaManager`, `TarGzExtractor`), persistent `pgdata/` layout & service supervision |
| Local LLM & Triage (`llm/`) | [[android/llm/README\|llm/README]] | [llm/](../../android/app/src/main/java/com/xnsivy/hoshino/llm/) | Built-in `llama.cpp` JNI engine (`LlamaEngine` + 5m idle unload), Qwen2.5 GGUF downloader, loopback `127.0.0.1:8081` OpenAI server & `OfflineLogTriageAnalyzer` |
| Web Bridge (`bridge/`) | [[android/bridge/HoshinoWebBridge\|HoshinoWebBridge]] | [HoshinoWebBridge.kt](../../android/app/src/main/java/com/xnsivy/hoshino/bridge/HoshinoWebBridge.kt) | Exposes `window.HoshinoAndroid` runtime, OTA, local LLM (`nativeLlamaCompiled`), theme & start/stop/OTA check hooks to WebView |
| Compose UI (`ui/`) | [[android/ui/README\|ui/README]] | [ui/](../../android/app/src/main/java/com/xnsivy/hoshino/ui/) | Sakura Pink Sharp Parallelogram M3 theme (`DARK`/`LIGHT`), 4-tab `HoshinoAppShell`, `ContainerScreen`, `WebConsoleScreen`, `ContainerLogsScreen`, `LocalLogTriageSheet`, `OtaAndAiScreen` & `OtaRolloutSheet` |
| Unit Tests (`test/`) | [[android/container/ContainerConfig\|ContainerConfig]], [[android/container/OtaManager\|OtaManager]], [[android/llm/OfflineLogTriageAnalyzer\|OfflineLogTriageAnalyzer]] | [ContainerConfigTest.kt](../../android/app/src/test/java/com/xnsivy/hoshino/container/ContainerConfigTest.kt), [OtaManagerTest.kt](../../android/app/src/test/java/com/xnsivy/hoshino/container/OtaManagerTest.kt), [OfflineLogTriageAndLlmTest.kt](../../android/app/src/test/java/com/xnsivy/hoshino/llm/OfflineLogTriageAndLlmTest.kt) | JUnit tests (`org.json:json` enabled) for config URLs, `SlotManifest`, `TarGzExtractor`, ChatML, OpenAI schemas, GGUF headers & deterministic offline triage |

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

## 🗺️ Master Implementation Plan
- [[architecture/android-version|Hoshino Android Version Architecture & Phased Implementation Plan]] — Full Phase 1–4 blueprint covering `nodejs-mobile` `:container` process isolation, `@electric-sql/pglite` persistence, Layer-2 Slot A/B OTA updater, built-in `llama.cpp` JNI (`127.0.0.1:8081`), Sakura Sharp Parallelogram Compose UI ([designs/android.figcraft](../../designs/android.figcraft)), and GitHub Actions CI/CD ([[tasks/solved/TASK-041-local-llm-and-android-web-endpoints|TASK-041]] .. [[tasks/solved/TASK-044-android-llama-cpp-triage-and-ci-cd|TASK-044]]).

---

## 🚦 Verification Status
> [!IMPORTANT]
> The Windows development host has no installed JDK, Android SDK, or Gradle CLI. Automated NDK CMake compilation (`llama.cpp` + `libnode.so`), JUnit execution, and APK packaging are configured in [.github/workflows/android-ci.yml](../../.github/workflows/android-ci.yml) and [.github/workflows/release-android-ota.yml](../../.github/workflows/release-android-ota.yml).
