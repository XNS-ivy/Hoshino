---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-12
---

# `android/app/src/main/java/com/xnsivy/hoshino/llm/ModelDownloadManager.kt`

**Source**: [ModelDownloadManager.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/ModelDownloadManager.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 284
- **Symbols**: 9

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ModelDownloadPhase` | `class` | [L25-L32](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/ModelDownloadManager.kt#L25-L32) | `enum class ModelDownloadPhase {` |
| `LlmModelPreset` | `class` | [L34-L42](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/ModelDownloadManager.kt#L34-L42) | `data class LlmModelPreset(` |
| `ModelDownloadState` | `class` | [L44-L51](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/ModelDownloadManager.kt#L44-L51) | `data class ModelDownloadState(` |
| `ModelDownloadManager` | `object` | [L57-L283](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/ModelDownloadManager.kt#L57-L283) | Downloads and verifies quantized '.gguf' weights into persistent 'filesDir/hoshino-container/models/' using temporary '.part' staging, disk-headroom checks, and GGUF magic header + optional SHA-256 verification. |
| `startDownload` | `fun` | [L88-L241](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/ModelDownloadManager.kt#L88-L241) | `fun startDownload(context: Context, preset: LlmModelPreset) {` |
| `cancelDownload` | `fun` | [L243-L246](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/ModelDownloadManager.kt#L243-L246) | `fun cancelDownload() {` |
| `deleteModel` | `fun` | [L248-L259](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/ModelDownloadManager.kt#L248-L259) | `fun deleteModel(context: Context, fileName: String) {` |
| `verifyGgufHeader` | `fun` | [L261-L274](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/ModelDownloadManager.kt#L261-L274) | `fun verifyGgufHeader(file: File): Boolean {` |
| `hasSufficientDiskSpace` | `fun` | [L276-L282](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/ModelDownloadManager.kt#L276-L282) | `private fun hasSufficientDiskSpace(dir: File, approxMb: Int): Boolean {` |
