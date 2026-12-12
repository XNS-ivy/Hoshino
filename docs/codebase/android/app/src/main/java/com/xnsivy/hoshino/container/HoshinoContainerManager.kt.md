---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-12
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt`

**Source**: [HoshinoContainerManager.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 522
- **Symbols**: 23

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `HoshinoContainerManager` | `object` | [L40-L521](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L40-L521) | UI-process supervisor binding cleanly to the isolated ':container' service via 'Messenger' IPC, tracking live '/api/system/version' health telemetry, OTA state, and bounded runtime logs. |
| `handleMessage` | `fun` | [L64-L113](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L64-L113) | `override fun handleMessage(msg: Message) {` |
| `onServiceConnected` | `fun` | [L119-L128](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L119-L128) | `override fun onServiceConnected(name: ComponentName?, service: IBinder?) {` |
| `onServiceDisconnected` | `fun` | [L130-L137](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L130-L137) | `override fun onServiceDisconnected(name: ComponentName?) {` |
| `initializeLayout` | `fun` | [L143-L179](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L143-L179) | Initializes sandbox folders, persisted OTA slot pointer, and model discovery without booting Node. |
| `updateConfig` | `fun` | [L181-L189](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L181-L189) | `fun updateConfig(transform: (ContainerConfig) -> ContainerConfig) {` |
| `toggleThemeMode` | `fun` | [L191-L197](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L191-L197) | `fun toggleThemeMode() {` |
| `setThemeMode` | `fun` | [L199-L201](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L199-L201) | `fun setThemeMode(mode: ThemeMode) {` |
| `updateOtaState` | `fun` | [L203-L207](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L203-L207) | `fun updateOtaState(transform: (OtaState) -> OtaState) {` |
| `updateLocalLlmPrefs` | `fun` | [L209-L213](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L209-L213) | `fun updateLocalLlmPrefs(transform: (LocalLlmUiState) -> LocalLlmUiState) {` |
| `startContainer` | `fun` | [L218-L302](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L218-L302) | Launches the isolated ':container' service and starts HTTP health monitoring. |
| `stopContainer` | `fun` | [L307-L313](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L307-L313) | Stops the ':container' service gracefully (flushing PGlite WAL) and tears down health probes. |
| `restartContainer` | `fun` | [L318-L331](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L318-L331) | Cleanly terminates the isolated ':container' OS process before starting a fresh V8 isolate. |
| `appendLog` | `fun` | [L333-L348](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L333-L348) | `fun appendLog(level: ContainerLogLevel, source: String, message: String) {` |
| `clearLogs` | `fun` | [L350-L352](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L350-L352) | `fun clearLogs() {` |
| `probeSystemVersionSync` | `fun` | [L357-L387](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L357-L387) | Probes 'GET <baseUrl>/api/system/version' for live bundle metadata, DB readiness, and local LLM status. |
| `SystemProbeResult` | `class` | [L389-L396](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L389-L396) | `data class SystemProbeResult(` |
| `pollAndApplySystemVersion` | `fun` | [L398-L432](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L398-L432) | `private fun pollAndApplySystemVersion(context: Context, baseUrl: String): Boolean {` |
| `bindServiceIfNeeded` | `fun` | [L434-L440](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L434-L440) | `private fun bindServiceIfNeeded(context: Context) {` |
| `unbindServiceSafely` | `fun` | [L442-L455](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L442-L455) | `private fun unbindServiceSafely(context: Context?) {` |
| `stopInternal` | `fun` | [L457-L477](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L457-L477) | `private fun stopInternal(context: Context?) {` |
| `startHealthMonitorLoop` | `fun` | [L479-L502](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L479-L502) | `private fun startHealthMonitorLoop(context: Context) {` |
| `probeHttpHealth` | `fun` | [L504-L520](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L504-L520) | `private fun probeHttpHealth(rawUrl: String): Boolean {` |
