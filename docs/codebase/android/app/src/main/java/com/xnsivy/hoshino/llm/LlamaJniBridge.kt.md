---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-12
---

# `android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaJniBridge.kt`

**Source**: [LlamaJniBridge.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaJniBridge.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 77
- **Symbols**: 8

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `LlamaJniBridge` | `object` | [L6-L76](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaJniBridge.kt#L6-L76) | JNI wrapper over native 'libhoshino_llama_jni.so' (statically linked to 'llama.cpp' when bundled). |
| `isBridgeLoaded` | `fun` | [L17-L22](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaJniBridge.kt#L17-L22) | `fun isBridgeLoaded(): Boolean = bridgeLoaded` |
| `isCompiledWithLlama` | `fun` | [L19-L22](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaJniBridge.kt#L19-L22) | `fun isCompiledWithLlama(): Boolean {` |
| `getLastError` | `fun` | [L24-L27](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaJniBridge.kt#L24-L27) | `fun getLastError(): String {` |
| `getEstimatedRamMb` | `fun` | [L29-L32](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaJniBridge.kt#L29-L32) | `fun getEstimatedRamMb(): Int {` |
| `loadModel` | `fun` | [L34-L37](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaJniBridge.kt#L34-L37) | `fun loadModel(modelPath: String, contextSize: Int = 2048, threads: Int = 4): Int {` |
| `unloadModel` | `fun` | [L39-L42](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaJniBridge.kt#L39-L42) | `fun unloadModel() {` |
| `generateCompletion` | `fun` | [L44-L52](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaJniBridge.kt#L44-L52) | `fun generateCompletion(` |
