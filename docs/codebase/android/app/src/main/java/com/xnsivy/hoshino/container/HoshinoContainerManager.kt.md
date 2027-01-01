---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2027-01-01
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt`

**Source**: [HoshinoContainerManager.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 642
- **Symbols**: 30

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `HoshinoContainerManager` | `object` | [L42-L641](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L42-L641) | UI-process supervisor binding cleanly to the isolated ':container' service via 'Messenger' IPC, tracking live '/api/system/version' health telemetry, OTA state, and bounded runtime logs. |
| `handleMessage` | `fun` | [L66-L115](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L66-L115) | `override fun handleMessage(msg: Message) {` |
| `onServiceConnected` | `fun` | [L121-L130](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L121-L130) | `override fun onServiceConnected(name: ComponentName?, service: IBinder?) {` |
| `onServiceDisconnected` | `fun` | [L132-L139](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L132-L139) | `override fun onServiceDisconnected(name: ComponentName?) {` |
| `initializeLayout` | `fun` | [L145-L181](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L145-L181) | Initializes sandbox folders, persisted OTA slot pointer, and model discovery without booting Node. |
| `updateConfig` | `fun` | [L183-L191](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L183-L191) | `fun updateConfig(transform: (ContainerConfig) -> ContainerConfig) {` |
| `toggleThemeMode` | `fun` | [L193-L199](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L193-L199) | `fun toggleThemeMode() {` |
| `setThemeMode` | `fun` | [L201-L203](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L201-L203) | `fun setThemeMode(mode: ThemeMode) {` |
| `updateOtaState` | `fun` | [L205-L209](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L205-L209) | `fun updateOtaState(transform: (OtaState) -> OtaState) {` |
| `updateLocalLlmPrefs` | `fun` | [L211-L215](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L211-L215) | `fun updateLocalLlmPrefs(transform: (LocalLlmUiState) -> LocalLlmUiState) {` |
| `startContainer` | `fun` | [L220-L235](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L220-L235) | Launches the isolated ':container' service and starts HTTP health monitoring. |
| `startContainerInternal` | `fun` | [L237-L324](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L237-L324) | `private suspend fun startContainerInternal(` |
| `stopContainer` | `fun` | [L329-L335](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L329-L335) | Stops the ':container' service gracefully (flushing PGlite WAL) and tears down health probes. |
| `restartContainer` | `fun` | [L340-L349](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L340-L349) | Cleanly terminates the isolated ':container' OS process before starting a fresh V8 isolate. |
| `awaitStopAndRestartContainer` | `fun` | [L355-L385](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L355-L385) | Suspends until the old ':container' process exits cleanly (force-killing stale PIDs past 6.5s), then dispatches a fresh runtime boot for the requested slot. |
| `getContainerProcessPid` | `fun` | [L387-L391](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L387-L391) | `private fun getContainerProcessPid(context: Context): Int? {` |
| `isContainerProcessRunning` | `fun` | [L393-L395](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L393-L395) | `private fun isContainerProcessRunning(context: Context): Boolean {` |
| `waitForContainerProcessExit` | `fun` | [L397-L407](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L397-L407) | `private suspend fun waitForContainerProcessExit(context: Context, timeoutMs: Long): Boolean {` |
| `appendLog` | `fun` | [L409-L424](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L409-L424) | `fun appendLog(level: ContainerLogLevel, source: String, message: String) {` |
| `clearLogs` | `fun` | [L426-L428](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L426-L428) | `fun clearLogs() {` |
| `probeSystemVersionSync` | `fun` | [L433-L435](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L433-L435) | Probes 'GET <baseUrl>/api/system/version' for live bundle metadata, DB readiness, and local LLM status. |
| `probeSystemVersionDetailed` | `fun` | [L440-L495](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L440-L495) | Probes 'GET <baseUrl>/api/system/version' and returns HTTP status / error diagnostics on failure. |
| `SystemProbeOutcome` | `class` | [L497-L501](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L497-L501) | `data class SystemProbeOutcome(` |
| `SystemProbeResult` | `class` | [L503-L510](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L503-L510) | `data class SystemProbeResult(` |
| `pollAndApplySystemVersion` | `fun` | [L512-L546](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L512-L546) | `private fun pollAndApplySystemVersion(context: Context, baseUrl: String): Boolean {` |
| `bindServiceIfNeeded` | `fun` | [L548-L554](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L548-L554) | `private fun bindServiceIfNeeded(context: Context) {` |
| `unbindServiceSafely` | `fun` | [L556-L569](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L556-L569) | `private fun unbindServiceSafely(context: Context?) {` |
| `stopInternal` | `fun` | [L571-L593](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L571-L593) | `private fun stopInternal(context: Context?) {` |
| `startHealthMonitorLoop` | `fun` | [L595-L622](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L595-L622) | `private fun startHealthMonitorLoop(context: Context) {` |
| `probeHttpHealth` | `fun` | [L624-L640](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt#L624-L640) | `private fun probeHttpHealth(rawUrl: String): Boolean {` |
