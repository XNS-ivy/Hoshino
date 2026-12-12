---
tags: [android, webview, bridge, ipc, ota, llm]
aliases: [HoshinoWebBridge]
updated: 2026-12-11
---

# 🌉 `HoshinoWebBridge.kt` — `window.HoshinoAndroid` JS Bridge

> **Source**: [HoshinoWebBridge.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/bridge/HoshinoWebBridge.kt)
> **Parent MOC**: [[android/README|Hoshino Android MOC]]

## Role & Scope
Injected into WebView as `window.HoshinoAndroid` inside `WebConsoleScreen`, letting Hoshino WebUI query self-hosted container runtime state, Layer-2 Slot A/B OTA metadata, local LLM readiness, and shared Dark/Light theme mode.

## `@JavascriptInterface` API
- `getContainerStatusJson(): String` — Returns live container phase, active port, uptime, and DB/layout readiness JSON.
- `getOtaStatusJson(): String` — Returns active/pending `OtaSlot`, OTA phase, downloaded/staged version, and rollback flags JSON.
- `getLocalLlmStatusJson(): String` — Returns local `llama.cpp` loopback availability (`127.0.0.1:8081`), `nativeLlamaCompiled` JNI readiness flag, active GGUF model, and idle policy JSON.
- `getBackendBaseUrl(): String` — Resolves the active backend API origin.
- `getThemeMode(): String` / `setThemeMode(mode: String?)` — Reads or toggles synchronized Dark/Light mode (`ThemeMode.DARK` / `ThemeMode.LIGHT`) across Compose UI and WebUI.
- `requestStartContainer()` / `requestStopContainer()` / `requestOtaCheck()` — Triggers container lifecycle actions or GitHub Releases OTA checks from WebUI.
- `logFromWeb(level: String?, message: String?)` — Forwards WebView console telemetry into [[android/container/HoshinoContainerManager|HoshinoContainerManager]] logs.
