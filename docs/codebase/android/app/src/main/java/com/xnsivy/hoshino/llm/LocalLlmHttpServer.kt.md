---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-12
---

# `android/app/src/main/java/com/xnsivy/hoshino/llm/LocalLlmHttpServer.kt`

**Source**: [LocalLlmHttpServer.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LocalLlmHttpServer.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 328
- **Symbols**: 14

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `LocalLlmHttpServer` | `object` | [L27-L327](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LocalLlmHttpServer.kt#L27-L327) | Lightweight loopback-only OpenAI-compatible HTTP server ('127.0.0.1:8081') backed by [LlamaEngine]. Serves 'GET /health', 'GET /v1/models', and 'POST /v1/chat/completions' strictly for local IPC between Hoshino's isolated Node.js container ('Hoshino-Backend/sr |
| `isRunning` | `fun` | [L42-L42](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LocalLlmHttpServer.kt#L42-L42) | `fun isRunning(): Boolean = serverSocket?.let { !it.isClosed } == true` |
| `start` | `fun` | [L45-L81](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LocalLlmHttpServer.kt#L45-L81) | `fun start(context: Context, port: Int = HoshinoContainerManager.state.value.config.localLlmPort) {` |
| `stop` | `fun` | [L84-L87](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LocalLlmHttpServer.kt#L84-L87) | `fun stop() {` |
| `stopInternal` | `fun` | [L89-L95](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LocalLlmHttpServer.kt#L89-L95) | `private fun stopInternal() {` |
| `handleClient` | `fun` | [L97-L150](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LocalLlmHttpServer.kt#L97-L150) | `private suspend fun handleClient(context: Context, client: Socket) {` |
| `RawHttpRequest` | `class` | [L152-L156](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LocalLlmHttpServer.kt#L152-L156) | `private data class RawHttpRequest(` |
| `readHttpRequest` | `fun` | [L158-L212](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LocalLlmHttpServer.kt#L158-L212) | `private fun readHttpRequest(input: InputStream): RawHttpRequest? {` |
| `writeHttpResponse` | `fun` | [L214-L227](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LocalLlmHttpServer.kt#L214-L227) | `private fun writeHttpResponse(socket: Socket, status: Int, reason: String, jsonBody: String) {` |
| `parseChatCompletionRequest` | `fun` | [L229-L255](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LocalLlmHttpServer.kt#L229-L255) | `fun parseChatCompletionRequest(rawJson: String): LlmCompletionRequest? {` |
| `buildHealthJson` | `fun` | [L257-L269](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LocalLlmHttpServer.kt#L257-L269) | `fun buildHealthJson(` |
| `buildModelsListJson` | `fun` | [L271-L285](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LocalLlmHttpServer.kt#L271-L285) | `fun buildModelsListJson(modelFiles: List<String>): String = JSONObject().apply {` |
| `buildChatCompletionResponseJson` | `fun` | [L287-L316](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LocalLlmHttpServer.kt#L287-L316) | `fun buildChatCompletionResponseJson(output: LlmCompletionOutput): String = JSONObject().apply {` |
| `buildErrorJson` | `fun` | [L318-L326](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LocalLlmHttpServer.kt#L318-L326) | `fun buildErrorJson(message: String): String = JSONObject().apply {` |
