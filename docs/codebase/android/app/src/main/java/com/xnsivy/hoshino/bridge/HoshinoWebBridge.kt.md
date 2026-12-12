---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-12
---

# `android/app/src/main/java/com/xnsivy/hoshino/bridge/HoshinoWebBridge.kt`

**Source**: [HoshinoWebBridge.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/bridge/HoshinoWebBridge.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 123
- **Symbols**: 11

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `HoshinoWebBridge` | `class` | [L17-L122](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/bridge/HoshinoWebBridge.kt#L17-L122) | Exposes native container, OTA Slot A/B, theme, and local LLM telemetry & lifecycle hooks to the embedded Web Console via 'window.HoshinoAndroid'. |
| `getContainerStatusJson` | `fun` | [L21-L43](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/bridge/HoshinoWebBridge.kt#L21-L43) | `fun getContainerStatusJson(): String {` |
| `getOtaStatusJson` | `fun` | [L46-L59](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/bridge/HoshinoWebBridge.kt#L46-L59) | `fun getOtaStatusJson(): String {` |
| `getLocalLlmStatusJson` | `fun` | [L62-L74](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/bridge/HoshinoWebBridge.kt#L62-L74) | `fun getLocalLlmStatusJson(): String {` |
| `getBackendBaseUrl` | `fun` | [L77-L79](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/bridge/HoshinoWebBridge.kt#L77-L79) | `fun getBackendBaseUrl(): String {` |
| `getThemeMode` | `fun` | [L82-L84](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/bridge/HoshinoWebBridge.kt#L82-L84) | `fun getThemeMode(): String {` |
| `setThemeMode` | `fun` | [L87-L94](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/bridge/HoshinoWebBridge.kt#L87-L94) | `fun setThemeMode(mode: String?) {` |
| `requestStartContainer` | `fun` | [L97-L99](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/bridge/HoshinoWebBridge.kt#L97-L99) | `fun requestStartContainer() {` |
| `requestStopContainer` | `fun` | [L102-L104](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/bridge/HoshinoWebBridge.kt#L102-L104) | `fun requestStopContainer() {` |
| `requestOtaCheck` | `fun` | [L107-L109](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/bridge/HoshinoWebBridge.kt#L107-L109) | `fun requestOtaCheck() {` |
| `logFromWeb` | `fun` | [L112-L121](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/bridge/HoshinoWebBridge.kt#L112-L121) | `fun logFromWeb(level: String?, message: String?) {` |
