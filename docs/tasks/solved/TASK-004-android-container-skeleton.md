---
id: TASK-004
status: solved
tags: [task, solved, android, kotlin, compose, container]
aliases: [TASK-004, Android Container Skeleton]
created: 2026-12-02
updated: 2026-12-02
---

# ✅ `TASK-004`: Initial Hoshino Android Container Skeleton (Kotlin + Jetpack Compose)

> **Status**: ✅ Solved (Awaiting Android Studio / Gradle compilation & runtime verification)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Scope
- Create a modular Android Studio Gradle project inside `android/` (`com.xnsivy.hoshino`, Kotlin + Jetpack Compose + Material 3) serving as Hoshino's self-hosted on-device runtime container instead of third-party wrappers (Capacitor/Termux).
- Cover native container shell, isolated sandbox directory provisioning, foreground process lifecycle + wake-lock management, runtime/port health probing, WebView JS bridge, and unit test scaffold. Bundling compiled ARM64 Node/Bun + embedded DB (`PGlite` / SQLite) assets is deferred to the next packaging phase.

## 🧩 Related Modules
- [[android/README|Hoshino Android]]
- [[android/container/README|Container Runtime]]
- [[android/bridge/HoshinoWebBridge|HoshinoWebBridge]]
- [[android/ui/README|Compose UI]]

## 🧠 Architecture & Module Layout (`android/app/src/main/java/com/xnsivy/hoshino/`)
- **`HoshinoApplication.kt` & `MainActivity.kt`**: App notification channel registration, `enableEdgeToEdge()`, and runtime notification permission prompt (`POST_NOTIFICATIONS` on Android 13+).
- **`container/ContainerConfig.kt` & `ContainerState.kt`**: Immutable runtime mode (`LOCAL_CONTAINER` vs `REMOTE_HOST`), ports (`3040` backend, frontend target URL), status state machine (`STOPPED`, `INITIALIZING`, `RUNNING`, `ERROR`), and rolling container logs.
- **`container/ContainerFilesystemLayout.kt`**: Provisions isolated directories inside `filesDir/hoshino-container/` (`rootfs/`, `runtime/`, `backend/`, `frontend/`, `pgdata/`, `tmp/`, `logs/`).
- **`container/HoshinoContainerManager.kt`**: Supervises bundled ARM64 child process execution (`ProcessBuilder`), health checks (`127.0.0.1:3040`), graceful teardown, and structured stdout/stderr logging.
- **`container/HoshinoContainerService.kt`**: Android `ForegroundService` (`foregroundServiceType="dataSync"`) maintaining `PARTIAL_WAKE_LOCK` and persistent notification controls.
- **`bridge/HoshinoWebBridge.kt`**: `@JavascriptInterface` (`window.HoshinoAndroid`) bridging Web Console actions and live container status.
- **`ui/`**: Theme mirrored from `Hoshino-Frontend/src/index.css` (`#07090E`, `#0F1420`, `#00F2FE`, `#4FACFE`, `#8B5CF6`) and 3 Compose tabs (`ContainerScreen`, `WebConsoleScreen`, `ContainerLogsScreen`).

## 🔍 Verification Status
- Inspected Gradle wrapper/catalog (`agp 8.7.2`, `kotlin 2.1.0`, `compose-bom 2025.04.00`), Android manifest permissions, unit test scaffold (`ContainerConfigTest`), and `docs/android/` + `docs/README.md` (`path-resolver --audit` passed; local Android SDK compile pending).
