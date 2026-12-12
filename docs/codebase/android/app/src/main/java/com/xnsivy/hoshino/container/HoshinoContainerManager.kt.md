---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-12
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt`

**Source**: [HoshinoContainerManager.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 549
- **Symbols**: 25

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `HoshinoContainerManager` | `object` | [L41-L548](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L41-L548) | UI-process supervisor binding cleanly to the isolated ':container' service via 'Messenger' IPC, tracking live '/api/system/version' health telemetry, OTA state, and bounded runtime logs. |
| `handleMessage` | `fun` | [L65-L114](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L65-L114) | `override fun handleMessage(msg: Message) {` |
| `onServiceConnected` | `fun` | [L120-L129](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L120-L129) | `override fun onServiceConnected(name: ComponentName?, service: IBinder?) {` |
| `onServiceDisconnected` | `fun` | [L131-L138](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L131-L138) | `override fun onServiceDisconnected(name: ComponentName?) {` |
| `initializeLayout` | `fun` | [L144-L180](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L144-L180) | Initializes sandbox folders, persisted OTA slot pointer, and model discovery without booting Node. |
| `updateConfig` | `fun` | [L182-L190](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L182-L190) | `fun updateConfig(transform: (ContainerConfig) -> ContainerConfig) {` |
| `toggleThemeMode` | `fun` | [L192-L198](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L192-L198) | `fun toggleThemeMode() {` |
| `setThemeMode` | `fun` | [L200-L202](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L200-L202) | `fun setThemeMode(mode: ThemeMode) {` |
| `updateOtaState` | `fun` | [L204-L208](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L204-L208) | `fun updateOtaState(transform: (OtaState) -> OtaState) {` |
| `updateLocalLlmPrefs` | `fun` | [L210-L214](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L210-L214) | `fun updateLocalLlmPrefs(transform: (LocalLlmUiState) -> LocalLlmUiState) {` |
| `startContainer` | `fun` | [L219-L303](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L219-L303) | Launches the isolated ':container' service and starts HTTP health monitoring. |
| `stopContainer` | `fun` | [L308-L314](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L308-L314) | Stops the ':container' service gracefully (flushing PGlite WAL) and tears down health probes. |
| `restartContainer` | `fun` | [L319-L328](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L319-L328) | Cleanly terminates the isolated ':container' OS process before starting a fresh V8 isolate. |
| `awaitStopAndRestartContainer` | `fun` | [L333-L344](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L333-L344) | Suspends until the old ':container' process exits cleanly, then dispatches a fresh runtime boot. |
| `waitForContainerProcessExit` | `fun` | [L346-L358](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L346-L358) | `private suspend fun waitForContainerProcessExit(context: Context, timeoutMs: Long) {` |
| `appendLog` | `fun` | [L360-L375](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L360-L375) | `fun appendLog(level: ContainerLogLevel, source: String, message: String) {` |
| `clearLogs` | `fun` | [L377-L379](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L377-L379) | `fun clearLogs() {` |
| `probeSystemVersionSync` | `fun` | [L384-L414](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L384-L414) | Probes 'GET <baseUrl>/api/system/version' for live bundle metadata, DB readiness, and local LLM status. |
| `SystemProbeResult` | `class` | [L416-L423](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L416-L423) | `data class SystemProbeResult(` |
| `pollAndApplySystemVersion` | `fun` | [L425-L459](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L425-L459) | `private fun pollAndApplySystemVersion(context: Context, baseUrl: String): Boolean {` |
| `bindServiceIfNeeded` | `fun` | [L461-L467](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L461-L467) | `private fun bindServiceIfNeeded(context: Context) {` |
| `unbindServiceSafely` | `fun` | [L469-L482](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L469-L482) | `private fun unbindServiceSafely(context: Context?) {` |
| `stopInternal` | `fun` | [L484-L504](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L484-L504) | `private fun stopInternal(context: Context?) {` |
| `startHealthMonitorLoop` | `fun` | [L506-L529](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L506-L529) | `private fun startHealthMonitorLoop(context: Context) {` |
| `probeHttpHealth` | `fun` | [L531-L547](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L531-L547) | `private fun probeHttpHealth(rawUrl: String): Boolean {` |
