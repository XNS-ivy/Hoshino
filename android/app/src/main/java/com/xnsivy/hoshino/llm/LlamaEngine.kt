package com.xnsivy.hoshino.llm

import android.app.ActivityManager
import android.content.Context
import com.xnsivy.hoshino.container.ContainerFilesystemLayout
import com.xnsivy.hoshino.container.ContainerLogLevel
import com.xnsivy.hoshino.container.HoshinoContainerManager
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import java.io.File

data class LlmChatMessage(
    val role: String,
    val content: String,
)

data class LlmCompletionRequest(
    val model: String,
    val messages: List<LlmChatMessage>,
    val maxTokens: Int = 384,
    val temperature: Float = 0.25f,
)

data class LlmCompletionOutput(
    val text: String,
    val model: String,
    val durationMs: Long,
    val promptTokensEstimate: Int,
    val completionTokensEstimate: Int,
)

data class DeviceRamSnapshot(
    val totalRamMb: Int,
    val availableRamMb: Int,
    val isLowRamDevice: Boolean,
)

/**
 * Thread-safe on-device `llama.cpp` inference coordinator managing GGUF loading,
 * RAM budget checks (`ActivityManager`), and configurable idle auto-unload timers.
 */
object LlamaEngine {
    private const val LOW_RAM_THRESHOLD_MB = 6144
    private const val DEFAULT_CONTEXT_SIZE = 2048

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val engineMutex = Mutex()
    private var idleUnloadJob: Job? = null

    @Volatile
    private var loadedModelFile: File? = null

    fun isModelLoaded(): Boolean = loadedModelFile != null && LlamaJniBridge.getEstimatedRamMb() > 0

    fun getLoadedModelName(): String? = loadedModelFile?.name

    fun readDeviceRam(context: Context): DeviceRamSnapshot {
        val am = context.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager
        if (am == null) {
            return DeviceRamSnapshot(totalRamMb = 0, availableRamMb = 0, isLowRamDevice = false)
        }
        val info = ActivityManager.MemoryInfo()
        am.getMemoryInfo(info)
        val totalMb = (info.totalMem / (1024L * 1024L)).toInt()
        val availMb = (info.availMem / (1024L * 1024L)).toInt()
        return DeviceRamSnapshot(
            totalRamMb = totalMb,
            availableRamMb = availMb,
            isLowRamDevice = totalMb in 1 until LOW_RAM_THRESHOLD_MB,
        )
    }

    suspend fun loadModel(context: Context, modelFile: File): Result<Int> = withContext(Dispatchers.IO) {
        engineMutex.withLock {
            if (!modelFile.exists() || !modelFile.isFile || modelFile.length() < 1024L * 1024L) {
                return@withLock Result.failure(
                    IllegalStateException("Invalid GGUF file: ${modelFile.name}"),
                )
            }
            if (!LlamaJniBridge.isCompiledWithLlama()) {
                return@withLock Result.failure(
                    IllegalStateException(LlamaJniBridge.getLastError().ifBlank {
                        "llama.cpp native backend not bundled in this build"
                    }),
                )
            }

            val threads = Runtime.getRuntime().availableProcessors().coerceIn(2, 4)
            val code = LlamaJniBridge.loadModel(
                modelPath = modelFile.absolutePath,
                contextSize = DEFAULT_CONTEXT_SIZE,
                threads = threads,
            )
            if (code != 0) {
                val err = LlamaJniBridge.getLastError().ifBlank { "Native load error ($code)" }
                HoshinoContainerManager.appendLog(ContainerLogLevel.ERROR, "LocalLLM", err)
                return@withLock Result.failure(IllegalStateException(err))
            }

            loadedModelFile = modelFile
            val ramMb = LlamaJniBridge.getEstimatedRamMb()
            HoshinoContainerManager.updateLocalLlmPrefs { current ->
                current.copy(
                    activeModelName = modelFile.name,
                    ramUsageMb = ramMb,
                )
            }
            HoshinoContainerManager.appendLog(
                ContainerLogLevel.INFO,
                "LocalLLM",
                "Loaded GGUF ${modelFile.name} (~${ramMb} MB native heap, threads=$threads)",
            )
            scheduleIdleUnloadLocked()
            Result.success(ramMb)
        }
    }

    suspend fun unloadModel(reason: String = "Manual unload") = withContext(Dispatchers.IO) {
        engineMutex.withLock {
            unloadLocked(reason)
        }
    }

    fun unloadModelAsync(reason: String = "System memory pressure") {
        scope.launch {
            engineMutex.withLock {
                unloadLocked(reason)
            }
        }
    }

    suspend fun generateChatCompletion(
        context: Context,
        request: LlmCompletionRequest,
    ): Result<LlmCompletionOutput> = withContext(Dispatchers.IO) {
        engineMutex.withLock {
            val activeFile = ensureModelLoadedLocked(context, request.model)
                ?: return@withLock Result.failure(
                    IllegalStateException(
                        LlamaJniBridge.getLastError().ifBlank {
                            "No GGUF model downloaded or native llama.cpp backend unavailable"
                        },
                    ),
                )

            idleUnloadJob?.cancel()
            val prompt = formatChatMlPrompt(request.messages)
            val startedAt = System.currentTimeMillis()
            val rawOutput = LlamaJniBridge.generateCompletion(
                prompt = prompt,
                maxTokens = request.maxTokens.coerceIn(16, 1024),
                temperature = request.temperature.coerceIn(0f, 1.5f),
                stopSeq = "<|im_end|>",
            )
            val durationMs = (System.currentTimeMillis() - startedAt).coerceAtLeast(1L)
            scheduleIdleUnloadLocked()

            val cleaned = rawOutput.trim()
            if (cleaned.isBlank()) {
                val err = LlamaJniBridge.getLastError().ifBlank {
                    "Local inference produced an empty response"
                }
                return@withLock Result.failure(IllegalStateException(err))
            }

            Result.success(
                LlmCompletionOutput(
                    text = cleaned,
                    model = activeFile.name,
                    durationMs = durationMs,
                    promptTokensEstimate = estimateTokenCount(prompt),
                    completionTokensEstimate = estimateTokenCount(cleaned),
                ),
            )
        }
    }

    private fun ensureModelLoadedLocked(context: Context, requestedModel: String): File? {
        val current = loadedModelFile
        if (current != null && current.exists() && LlamaJniBridge.getEstimatedRamMb() > 0) {
            if (requestedModel.isBlank() || current.name.contains(requestedModel, ignoreCase = true)) {
                return current
            }
        }

        if (!LlamaJniBridge.isCompiledWithLlama()) {
            return null
        }

        val modelsDir = ContainerFilesystemLayout.modelsDir(context)
        val candidate = resolveTargetModelFile(modelsDir, requestedModel) ?: return null
        val threads = Runtime.getRuntime().availableProcessors().coerceIn(2, 4)
        val code = LlamaJniBridge.loadModel(candidate.absolutePath, DEFAULT_CONTEXT_SIZE, threads)
        if (code != 0) {
            return null
        }

        loadedModelFile = candidate
        val ramMb = LlamaJniBridge.getEstimatedRamMb()
        HoshinoContainerManager.updateLocalLlmPrefs {
            it.copy(activeModelName = candidate.name, ramUsageMb = ramMb)
        }
        return candidate
    }

    private fun unloadLocked(reason: String) {
        idleUnloadJob?.cancel()
        idleUnloadJob = null
        val prevName = loadedModelFile?.name
        loadedModelFile = null
        LlamaJniBridge.unloadModel()
        HoshinoContainerManager.updateLocalLlmPrefs { it.copy(ramUsageMb = 0) }
        if (prevName != null) {
            HoshinoContainerManager.appendLog(
                ContainerLogLevel.INFO,
                "LocalLLM",
                "Unloaded $prevName ($reason)",
            )
        }
    }

    private fun scheduleIdleUnloadLocked() {
        idleUnloadJob?.cancel()
        val timeoutMinutes = HoshinoContainerManager.state.value.config.autoUnloadLlmMinutes
        if (timeoutMinutes <= 0) {
            idleUnloadJob = null
            return
        }
        idleUnloadJob = scope.launch {
            delay(timeoutMinutes * 60_000L)
            engineMutex.withLock {
                if (loadedModelFile != null) {
                    unloadLocked("Idle timeout (${timeoutMinutes}m)")
                }
            }
        }
    }

    /**
     * Formats OpenAI-style chat messages into Qwen2.5 ChatML tokens.
     */
    fun formatChatMlPrompt(messages: List<LlmChatMessage>): String {
        if (messages.isEmpty()) {
            return "<|im_start|>user\nHello<|im_end|>\n<|im_start|>assistant\n"
        }
        return buildString {
            for (msg in messages) {
                val role = when (msg.role.trim().lowercase()) {
                    "system" -> "system"
                    "assistant" -> "assistant"
                    else -> "user"
                }
                append("<|im_start|>")
                append(role)
                append('\n')
                append(msg.content.trim())
                append("<|im_end|>\n")
            }
            append("<|im_start|>assistant\n")
        }
    }

    fun estimateTokenCount(text: String): Int = ((text.length + 3) / 4).coerceAtLeast(1)

    fun resolveTargetModelFile(modelsDir: File, requestedModel: String): File? {
        val candidates = modelsDir.listFiles()
            ?.filter { it.isFile && it.name.endsWith(".gguf", ignoreCase = true) && it.length() > 1024L * 1024L }
            ?.sortedBy { it.name }
            .orEmpty()
        if (candidates.isEmpty()) return null
        if (requestedModel.isNotBlank()) {
            candidates.firstOrNull { it.name.equals(requestedModel, ignoreCase = true) }?.let { return it }
            candidates.firstOrNull { it.name.contains(requestedModel, ignoreCase = true) }?.let { return it }
        }
        return candidates.firstOrNull { it.name.contains("0.5b", ignoreCase = true) } ?: candidates.first()
    }
}
