---
tags: [android, bridge, webview, javascript-interface]
aliases: [HoshinoWebBridge]
updated: 2026-12-02
---

# 🌉 `HoshinoWebBridge.kt` — Native Android-to-WebView JS Bridge

> **Source**: [HoshinoWebBridge.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/bridge/HoshinoWebBridge.kt)

---

## 🎯 Architectural Role
Registered on the embedded WebView inside [[android/ui/README|WebConsoleScreen]] under `window.HoshinoAndroid`, bridging container telemetry and native lifecycle actions between Hoshino's React Web Console and Kotlin services.

---

## 🔧 `@JavascriptInterface` Methods

| Method | Return | Behavior |
| :--- | :--- | :--- |
| `getContainerStatusJson()` | `String` (JSON) | Serializes current [[android/container/ContainerState\|ContainerState]]: `status`, `statusMessage`, `backendPort`, `frontendPort`, `runtimeMode`, `backendReachable`, `attachedToExternalDaemon`, `containerRootPath`, `runtimeBinaryDetected`, `backendEntryDetected`, `frontendDistDetected` |
| `getBackendBaseUrl()` | `String` | Returns `HoshinoContainerManager.state.value.config.resolveBackendBaseUrl()` |
| `requestStartContainer()` | `Unit` | Delegates to `HoshinoContainerService.start(appContext)` |
| `requestStopContainer()` | `Unit` | Delegates to `HoshinoContainerService.stop(appContext)` |
| `logFromWeb(level: String?, message: String?)` | `Unit` | Caps message at 500 characters, ignores blank inputs, maps `"ERROR"`/`"WARN"`/default `"INFO"`, and appends into `HoshinoContainerManager` logs under source `"WebConsole"` |
