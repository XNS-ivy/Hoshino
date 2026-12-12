---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-12
---

# `android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt`

**Source**: [LlamaEngine.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 285
- **Symbols**: 18

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `LlmChatMessage` | `class` | [L19-L22](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt#L19-L22) | `data class LlmChatMessage(` |
| `LlmCompletionRequest` | `class` | [L24-L29](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt#L24-L29) | `data class LlmCompletionRequest(` |
| `LlmCompletionOutput` | `class` | [L31-L37](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt#L31-L37) | `data class LlmCompletionOutput(` |
| `DeviceRamSnapshot` | `class` | [L39-L43](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt#L39-L43) | `data class DeviceRamSnapshot(` |
| `LlamaEngine` | `object` | [L49-L284](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt#L49-L284) | Thread-safe on-device 'llama.cpp' inference coordinator managing GGUF loading, RAM budget checks ('ActivityManager'), and configurable idle auto-unload timers. |
| `isModelLoaded` | `fun` | [L60-L78](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt#L60-L78) | `fun isModelLoaded(): Boolean = loadedModelFile != null && LlamaJniBridge.getEstimatedRamMb() > 0` |
| `getLoadedModelName` | `fun` | [L62-L78](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt#L62-L78) | `fun getLoadedModelName(): String? = loadedModelFile?.name` |
| `readDeviceRam` | `fun` | [L64-L78](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt#L64-L78) | `fun readDeviceRam(context: Context): DeviceRamSnapshot {` |
| `loadModel` | `fun` | [L80-L123](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt#L80-L123) | `suspend fun loadModel(context: Context, modelFile: File): Result<Int> = withContext(Dispatchers.IO) {` |
| `unloadModel` | `fun` | [L125-L129](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt#L125-L129) | `suspend fun unloadModel(reason: String = "Manual unload") = withContext(Dispatchers.IO) {` |
| `unloadModelAsync` | `fun` | [L131-L137](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt#L131-L137) | `fun unloadModelAsync(reason: String = "System memory pressure") {` |
| `generateChatCompletion` | `fun` | [L139-L183](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt#L139-L183) | `suspend fun generateChatCompletion(` |
| `ensureModelLoadedLocked` | `fun` | [L185-L211](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt#L185-L211) | `private fun ensureModelLoadedLocked(context: Context, requestedModel: String): File? {` |
| `unloadLocked` | `fun` | [L213-L227](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt#L213-L227) | `private fun unloadLocked(reason: String) {` |
| `scheduleIdleUnloadLocked` | `fun` | [L229-L244](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt#L229-L244) | `private fun scheduleIdleUnloadLocked() {` |
| `formatChatMlPrompt` | `fun` | [L249-L268](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt#L249-L268) | Formats OpenAI-style chat messages into Qwen2.5 ChatML tokens. |
| `estimateTokenCount` | `fun` | [L270-L283](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt#L270-L283) | `fun estimateTokenCount(text: String): Int = ((text.length + 3) / 4).coerceAtLeast(1)` |
| `resolveTargetModelFile` | `fun` | [L272-L283](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt#L272-L283) | `fun resolveTargetModelFile(modelsDir: File, requestedModel: String): File? {` |
