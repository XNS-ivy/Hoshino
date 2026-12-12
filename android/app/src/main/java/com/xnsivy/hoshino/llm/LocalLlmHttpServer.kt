package com.xnsivy.hoshino.llm

import android.content.Context
import com.xnsivy.hoshino.container.ContainerLogLevel
import com.xnsivy.hoshino.container.HoshinoContainerManager
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedInputStream
import java.io.ByteArrayOutputStream
import java.io.InputStream
import java.net.InetAddress
import java.net.ServerSocket
import java.net.Socket
import java.nio.charset.StandardCharsets

/**
 * Lightweight loopback-only OpenAI-compatible HTTP server (`127.0.0.1:8081`) backed by [LlamaEngine].
 * Serves `GET /health`, `GET /v1/models`, and `POST /v1/chat/completions` strictly for local IPC
 * between Hoshino's isolated Node.js container (`Hoshino-Backend/src/utils/localLlm.ts`) and on-device `llama.cpp`.
 */
object LocalLlmHttpServer {
    private const val LOOPBACK_HOST = "127.0.0.1"
    private const val MAX_BODY_BYTES = 512 * 1024

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    @Volatile
    private var serverSocket: ServerSocket? = null

    @Volatile
    private var acceptJob: Job? = null

    @Volatile
    private var runningPort: Int = -1

    fun isRunning(): Boolean = serverSocket?.let { !it.isClosed } == true

    @Synchronized
    fun start(context: Context, port: Int = HoshinoContainerManager.state.value.config.localLlmPort) {
        if (isRunning() && runningPort == port) return
        stopInternal()

        val appContext = context.applicationContext
        val addr = InetAddress.getByName(LOOPBACK_HOST)
        val socket = runCatching {
            ServerSocket(port, 32, addr)
        }.onFailure { err ->
            HoshinoContainerManager.appendLog(
                ContainerLogLevel.WARN,
                "LocalLLM",
                "Failed to bind $LOOPBACK_HOST:$port: ${err.message}",
            )
            HoshinoContainerManager.updateLocalLlmPrefs { it.copy(available = false) }
        }.getOrNull() ?: return

        serverSocket = socket
        runningPort = port
        HoshinoContainerManager.updateLocalLlmPrefs {
            it.copy(available = true, endpoint = "http://$LOOPBACK_HOST:$port")
        }
        HoshinoContainerManager.appendLog(
            ContainerLogLevel.INFO,
            "LocalLLM",
            "Loopback inference server listening on http://$LOOPBACK_HOST:$port",
        )

        acceptJob = scope.launch {
            while (isActive && !socket.isClosed) {
                val client = runCatching { socket.accept() }.getOrNull() ?: break
                launch {
                    handleClient(appContext, client)
                }
            }
        }
    }

    @Synchronized
    fun stop() {
        stopInternal()
        HoshinoContainerManager.updateLocalLlmPrefs { it.copy(available = false) }
    }

    private fun stopInternal() {
        acceptJob?.cancel()
        acceptJob = null
        runCatching { serverSocket?.close() }
        serverSocket = null
        runningPort = -1
    }

    private suspend fun handleClient(context: Context, client: Socket) {
        try {
            client.soTimeout = 10_000
            val input = BufferedInputStream(client.getInputStream())
            val req = readHttpRequest(input) ?: return
            val cleanPath = req.path.substringBefore('?')

            when {
                req.method == "GET" && cleanPath == "/health" -> {
                    val body = buildHealthJson(
                        loadedModel = LlamaEngine.getLoadedModelName()
                            ?: HoshinoContainerManager.state.value.localLlm.activeModelName,
                        nativeCompiled = LlamaJniBridge.isCompiledWithLlama(),
                        modelLoaded = LlamaEngine.isModelLoaded(),
                        ramUsageMb = LlamaJniBridge.getEstimatedRamMb(),
                    )
                    writeHttpResponse(client, 200, "OK", body)
                }

                req.method == "GET" && cleanPath == "/v1/models" -> {
                    val models = HoshinoContainerManager.state.value.localLlm.detectedModels
                    writeHttpResponse(client, 200, "OK", buildModelsListJson(models))
                }

                req.method == "POST" && cleanPath == "/v1/chat/completions" -> {
                    val parsed = parseChatCompletionRequest(req.body)
                    if (parsed == null) {
                        writeHttpResponse(client, 400, "Bad Request", buildErrorJson("Invalid OpenAI chat payload"))
                        return
                    }

                    val result = LlamaEngine.generateChatCompletion(context, parsed)
                    result.onSuccess { output ->
                        writeHttpResponse(client, 200, "OK", buildChatCompletionResponseJson(output))
                    }.onFailure { err ->
                        writeHttpResponse(
                            client,
                            503,
                            "Service Unavailable",
                            buildErrorJson(err.message ?: "Local inference unavailable"),
                        )
                    }
                }

                else -> {
                    writeHttpResponse(client, 404, "Not Found", buildErrorJson("Unknown route $cleanPath"))
                }
            }
        } catch (_: Throwable) {
            // Ignore abrupt socket teardown by client probes
        } finally {
            runCatching { client.close() }
        }
    }

    private data class RawHttpRequest(
        val method: String,
        val path: String,
        val body: String,
    )

    private fun readHttpRequest(input: InputStream): RawHttpRequest? {
        val headerBytes = ByteArrayOutputStream()
        var state = 0
        while (headerBytes.size() < 32 * 1024) {
            val b = input.read()
            if (b == -1) break
            headerBytes.write(b)
            state = when {
                state == 0 && b == '\r'.code -> 1
                state == 1 && b == '\n'.code -> 2
                state == 2 && b == '\r'.code -> 3
                state == 3 && b == '\n'.code -> 4
                b == '\r'.code -> 1
                else -> 0
            }
            if (state == 4) break
        }

        if (headerBytes.size() == 0) return null
        val headerText = headerBytes.toString(StandardCharsets.UTF_8.name())
        val lines = headerText.split("\r\n")
        val requestLine = lines.firstOrNull()?.trim().orEmpty()
        val parts = requestLine.split(' ')
        if (parts.size < 2) return null

        var contentLength = 0
        for (line in lines.drop(1)) {
            val idx = line.indexOf(':')
            if (idx > 0) {
                val key = line.substring(0, idx).trim().lowercase()
                if (key == "content-length") {
                    contentLength = line.substring(idx + 1).trim().toIntOrNull()?.coerceIn(0, MAX_BODY_BYTES) ?: 0
                }
            }
        }

        val bodyText = if (contentLength > 0) {
            val bodyBuf = ByteArray(contentLength)
            var offset = 0
            while (offset < contentLength) {
                val read = input.read(bodyBuf, offset, contentLength - offset)
                if (read < 0) break
                offset += read
            }
            String(bodyBuf, 0, offset, StandardCharsets.UTF_8)
        } else {
            ""
        }

        return RawHttpRequest(
            method = parts[0].uppercase(),
            path = parts[1],
            body = bodyText,
        )
    }

    private fun writeHttpResponse(socket: Socket, status: Int, reason: String, jsonBody: String) {
        val payload = jsonBody.toByteArray(StandardCharsets.UTF_8)
        val headers = buildString {
            append("HTTP/1.1 ").append(status).append(' ').append(reason).append("\r\n")
            append("Content-Type: application/json; charset=utf-8\r\n")
            append("Content-Length: ").append(payload.size).append("\r\n")
            append("Connection: close\r\n\r\n")
        }.toByteArray(StandardCharsets.US_ASCII)

        val out = socket.getOutputStream()
        out.write(headers)
        out.write(payload)
        out.flush()
    }

    fun parseChatCompletionRequest(rawJson: String): LlmCompletionRequest? {
        if (rawJson.isBlank()) return null
        return runCatching {
            val obj = JSONObject(rawJson)
            val model = obj.optString("model", "").trim()
            val maxTokens = obj.optInt("max_tokens", 384)
            val temperature = obj.optDouble("temperature", 0.25).toFloat()
            val arr = obj.optJSONArray("messages") ?: return@runCatching null
            val msgs = buildList {
                for (i in 0 until arr.length()) {
                    val item = arr.optJSONObject(i) ?: continue
                    val role = item.optString("role", "user")
                    val content = item.optString("content", "")
                    if (content.isNotBlank()) {
                        add(LlmChatMessage(role = role, content = content))
                    }
                }
            }
            if (msgs.isEmpty()) return@runCatching null
            LlmCompletionRequest(
                model = model,
                messages = msgs,
                maxTokens = maxTokens,
                temperature = temperature,
            )
        }.getOrNull()
    }

    fun buildHealthJson(
        loadedModel: String,
        nativeCompiled: Boolean,
        modelLoaded: Boolean,
        ramUsageMb: Int,
    ): String = JSONObject().apply {
        put("status", "ok")
        put("available", true)
        put("nativeCompiled", nativeCompiled)
        put("modelLoaded", modelLoaded)
        put("model", loadedModel)
        put("ramUsageMb", ramUsageMb)
    }.toString()

    fun buildModelsListJson(modelFiles: List<String>): String = JSONObject().apply {
        put("object", "list")
        val data = JSONArray()
        val list = if (modelFiles.isEmpty()) listOf("qwen2.5-0.5b-instruct-q4_k_m.gguf") else modelFiles
        for (name in list) {
            data.put(
                JSONObject().apply {
                    put("id", name)
                    put("object", "model")
                    put("owned_by", "hoshino-local-llamacpp")
                },
            )
        }
        put("data", data)
    }.toString()

    fun buildChatCompletionResponseJson(output: LlmCompletionOutput): String = JSONObject().apply {
        put("id", "hoshino-local-${System.currentTimeMillis()}")
        put("object", "chat.completion")
        put("created", System.currentTimeMillis() / 1000L)
        put("model", output.model)
        put(
            "choices",
            JSONArray().put(
                JSONObject().apply {
                    put("index", 0)
                    put(
                        "message",
                        JSONObject().apply {
                            put("role", "assistant")
                            put("content", output.text)
                        },
                    )
                    put("finish_reason", "stop")
                },
            ),
        )
        put(
            "usage",
            JSONObject().apply {
                put("prompt_tokens", output.promptTokensEstimate)
                put("completion_tokens", output.completionTokensEstimate)
                put("total_tokens", output.promptTokensEstimate + output.completionTokensEstimate)
            },
        )
    }.toString()

    fun buildErrorJson(message: String): String = JSONObject().apply {
        put(
            "error",
            JSONObject().apply {
                put("message", message)
                put("type", "local_llm_error")
            },
        )
    }.toString()
}
