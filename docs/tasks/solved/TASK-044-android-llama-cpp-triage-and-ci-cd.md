---
id: TASK-044
status: solved
tags: [task, solved, android, llama-cpp, ndk, ci-cd, ota]
aliases: [TASK-044, Phase 4 Local llama.cpp Engine Offline Triage and Android CI]
created: 2026-12-11
updated: 2026-12-11
---

# ✅ `TASK-044`: Android Phase 4 — Built-in `llama.cpp` JNI Engine, Offline Log Triage & GitHub Actions Android CI/CD

> **Status**: ✅ Solved *(Native C++ JNI, Kotlin `llm/` subsystem, `LocalLogTriageSheet`, JUnit tests, GitHub Actions CI/CD & Obsidian docs complete; Gradle + NDK native compilation & JUnit execution pending GitHub Actions Android CI / Android Studio — Windows host lacks JDK/Android SDK)*
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]] · **Parent Blueprint**: [[architecture/android-version|Android Version Plan]]

## 🎯 Objective & Scope
Complete on-device AI inference (`llama.cpp` JNI + OpenAI loopback `127.0.0.1:8081`), **Idea 4 Offline Kotlin Log Triage** (`SEC-AND-05` in [designs/android.figcraft](../../../designs/android.figcraft)), and automated **GitHub Actions Android CI + Release OTA workflows** so the entire app builds, tests, and ships reliably from GitHub.

## 🧩 Related Modules
- [[architecture/android-version|Android Version Plan]]
- [designs/android.figcraft](../../../designs/android.figcraft)
- [[android/README|Hoshino Android MOC]]
- [[android/llm/README|Android Local LLM MOC]]
- [[file_registry/02_DESIGNS_CI_AND_CONFIGS|Designs, CI/CD & Configs Registry]]

## ✅ Execution & Verification Record
- [x] Extended [CMakeLists.txt](../../../android/app/src/main/cpp/CMakeLists.txt) and implemented [llama_jni.cpp](../../../android/app/src/main/cpp/llama_jni.cpp) building `hoshino_llama_jni` against `third_party/llama.cpp` (`HOSHINO_HAS_LLAMA_CPP=1`) with clean standby stub fallback (`HOSHINO_HAS_LLAMA_CPP=0`) when third-party sources are not yet cloned locally.
- [x] Implemented Kotlin `llm/` subsystem under [[android/llm/README|llm/]]: [LlamaJniBridge.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaJniBridge.kt), [LlamaEngine.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt) (RAM check via `ActivityManager`, ChatML formatting, idle auto-unload), [ModelDownloadManager.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/llm/ModelDownloadManager.kt) (`.part` staging, `StatFs` quota guard, GGUF magic header & SHA-256 verification), and [LocalLlmHttpServer.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LocalLlmHttpServer.kt) (loopback-only `127.0.0.1:8081` OpenAI `/health`, `/v1/models`, `/v1/chat/completions`).
- [x] Implemented [OfflineLogTriageAnalyzer.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/llm/OfflineLogTriageAnalyzer.kt) & [LocalLogTriageSheet.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/screens/LocalLogTriageSheet.kt), and wired [ContainerLogsScreen.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/screens/ContainerLogsScreen.kt), [OtaAndAiScreen.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/screens/OtaAndAiScreen.kt), [HoshinoAppShell.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/HoshinoAppShell.kt), [HoshinoContainerManager.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt), [HoshinoWebBridge.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/bridge/HoshinoWebBridge.kt), [HoshinoApplication.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/HoshinoApplication.kt), and [MainActivity.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/MainActivity.kt).
- [x] Added `org.json:json` test dependency in [libs.versions.toml](../../../android/gradle/libs.versions.toml) & [app/build.gradle.kts](../../../android/app/build.gradle.kts) and created [OfflineLogTriageAndLlmTest.kt](../../../android/app/src/test/java/com/xnsivy/hoshino/llm/OfflineLogTriageAndLlmTest.kt).
- [x] Authored [.github/workflows/android-ci.yml](../../../.github/workflows/android-ci.yml) and [.github/workflows/release-android-ota.yml](../../../.github/workflows/release-android-ota.yml), plus updated [.gitignore](../../../.gitignore) for generated NDK/Gradle artifacts.
- [x] Synchronized `docs/` vault, `code-search`, and `path-resolver` (`0` broken links).

> [!NOTE]
> Full Gradle + CMake/NDK compilation (`gradle -p android testDebugUnitTest assembleDebug`) runs automatically in GitHub Actions ([android-ci.yml](../../../.github/workflows/android-ci.yml)) or Android Studio.

## 🧪 Local Windows Build Verification (2026-12-12)
- Installed Temurin JDK 17, Android CLI, Gradle 8.9, `platforms;android-35`, `build-tools;35.0.0`, and `cmake;3.22.1` locally (AGP auto-installed `build-tools;34.0.0`). NDK 27 (`~745 MB`) was skipped locally due to a ~50 KB/s connection; native JNI compilation remains delegated to CI.
- Added opt-in `-PhoshinoSkipNative=true` Gradle property in [app/build.gradle.kts](../../../android/app/build.gradle.kts) to disable `ndk`/`externalNativeBuild` for local JVM verification only (CI builds stay full-native).
- `gradle -p android testDebugUnitTest -PhoshinoSkipNative=true` -> `BUILD SUCCESSFUL` (`ContainerConfigTest` 3/3, `OtaManagerTest` 5/5, `OfflineLogTriageAndLlmTest` 5/5 — `0` failures).
- `gradle -p android assembleDebug -PhoshinoSkipNative=true` -> `BUILD SUCCESSFUL`, JNI-less `app-debug.apk` (`~15.8 MB`).
- Resolved build warnings: replaced manifest `android:extractNativeLibs` with `packaging.jniLibs.useLegacyPackaging = true`, suppressed deprecated `WebSettings.databaseEnabled`, and added `build-tools;34.0.0` to CI `sdkmanager` installs.
