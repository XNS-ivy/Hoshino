---
id: TASK-043
status: solved
tags: [task, solved, android, compose, ota, jni, figcraft]
aliases: [TASK-043, Phase 3 Android Sharp UI Process Isolation and OTA Updater]
created: 2026-12-11
updated: 2026-12-11
---

# ✅ `TASK-043`: Android Phase 3 — `:container` Process Isolation, Layer-2 Slot A/B OTA Updater & Sakura Sharp Compose UI

> **Status**: ✅ Solved *(Code, JUnit tests & Obsidian docs complete; Gradle compilation & JUnit execution pending GitHub Actions Android CI / Android Studio — Windows dev host lacks JDK/Android SDK)*
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]] · **Parent Blueprint**: [[architecture/android-version|Android Version Plan]]

## 🎯 Objective & Scope
Implement the full Android `:container` isolation architecture, Layer-2 Slot A/B atomic OTA updater, and Sakura Pink Sharp Parallelogram Compose UI defined in [designs/android.figcraft](../../../designs/android.figcraft) (`Screens 01–04, 07–08`):
1. Process-isolated `HoshinoContainerService` (`android:process=":container"`) loading `libnode.so` via C++ JNI (`node_bridge.cpp` `dlopen`/`dlsym`) on start/stop/OTA slot switches without V8 double-init crashes, bridged via cross-process `Messenger` IPC (`ContainerIpcContract`).
2. GitHub Releases `OtaManager` supporting `manifest.json` inspection, Layer-1 `minNativeVersion` APK gate (`BuildConfig.VERSION_CODE`), streaming SHA-256 verification, atomic `Slot A` / `Slot B` extraction via pure-JVM `TarGzExtractor`, and 30s `/api/system/version` health watchdog auto-rollback.
3. Full Compose UI refactor aligned with [designs/android.figcraft](../../../designs/android.figcraft) (`Dark` & `Light` modes, 24px blueprint grid, slanted `10dp` parallelogram buttons/chips, 4-tab `HoshinoAppShell`: `Runtime`, `Console`, `Logs`, `OTA & AI`), expanded `window.HoshinoAndroid` bridge, plus JUnit tests.

## 🧩 Related Modules
- [[architecture/android-version|Android Version Plan]]
- [designs/android.figcraft](../../../designs/android.figcraft)
- [[android/README|Hoshino Android MOC]]
- [[android/container/HoshinoContainerManager|HoshinoContainerManager]]
- [[android/container/HoshinoContainerService|HoshinoContainerService]]
- [[android/container/ContainerIpcContract|ContainerIpcContract]]
- [[android/container/NodeContainerJni|NodeContainerJni]]
- [[android/container/SlotManifest|SlotManifest]]
- [[android/container/OtaManager|OtaManager]]
- [[android/bridge/HoshinoWebBridge|HoshinoWebBridge]]
- [[android/ui/README|Android Compose UI]]

## ✅ Execution & Verification Record
- [x] Configured [AndroidManifest.xml](../../../android/app/src/main/AndroidManifest.xml) (`android:process=":container"`; native-lib extraction later moved to `packaging.jniLibs.useLegacyPackaging = true` in TASK-044 local build verification), [app/build.gradle.kts](../../../android/app/build.gradle.kts) (`versionName = "0.2.0"`, NDK ABI `arm64-v8a` & `x86_64`, CMake bridge), [strings.xml](../../../android/app/src/main/res/values/strings.xml), and [themes.xml](../../../android/app/src/main/res/values/themes.xml).
- [x] Implemented C++ JNI bridge ([CMakeLists.txt](../../../android/app/src/main/cpp/CMakeLists.txt), [node_bridge.cpp](../../../android/app/src/main/cpp/node_bridge.cpp)), [NodeContainerJni.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt), [ContainerIpcContract.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerIpcContract.kt), and updated [ContainerConfig.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerConfig.kt), [ContainerState.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerState.kt), [ContainerFilesystemLayout.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt), [HoshinoContainerManager.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt), and [HoshinoContainerService.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt).
- [x] Implemented [SlotManifest.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt) (`TarGzExtractor` with SHA-256 + path-traversal checks) & [OtaManager.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt) (GitHub Releases API, Layer-1 `minNativeVersion` gate, Slot A/B swap, 30s health watchdog + auto-rollback).
- [x] Implemented Sakura Pink Sharp Parallelogram theme & UI (`Color.kt`, `Theme.kt`, `SharpComponents.kt` replacing removed `GlassComponents.kt`), 4-tab [HoshinoAppShell.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/HoshinoAppShell.kt), [ContainerScreen.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/screens/ContainerScreen.kt), [WebConsoleScreen.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/screens/WebConsoleScreen.kt) (+ enhanced [HoshinoWebBridge.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/bridge/HoshinoWebBridge.kt)), [ContainerLogsScreen.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/screens/ContainerLogsScreen.kt), [OtaAndAiScreen.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/screens/OtaAndAiScreen.kt), and [OtaRolloutSheet.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/screens/OtaRolloutSheet.kt).
- [x] Added unit tests ([ContainerConfigTest.kt](../../../android/app/src/test/java/com/xnsivy/hoshino/container/ContainerConfigTest.kt), [OtaManagerTest.kt](../../../android/app/src/test/java/com/xnsivy/hoshino/container/OtaManagerTest.kt)), verified `0` stale `GlassComponents`/`HoshinoColors`/`HoshinoGlassCard` references and valid package/`R.*`/`BuildConfig.VERSION_CODE` references statically, and synced `docs/android/` + `code-search` + `path-resolver`.

> [!NOTE]
> Full Gradle build & JUnit test execution (`gradle -p android testDebugUnitTest assembleDebug`) runs automatically in GitHub Actions Android CI ([[tasks/solved/TASK-044-android-llama-cpp-triage-and-ci-cd|TASK-044]]) or Android Studio on a host with JDK + Android SDK + NDK.
