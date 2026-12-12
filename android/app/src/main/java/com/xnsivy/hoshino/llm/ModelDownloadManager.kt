package com.xnsivy.hoshino.llm

import android.content.Context
import android.os.StatFs
import com.xnsivy.hoshino.container.ContainerFilesystemLayout
import com.xnsivy.hoshino.container.ContainerLogLevel
import com.xnsivy.hoshino.container.HoshinoContainerManager
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest

enum class ModelDownloadPhase {
    IDLE,
    DOWNLOADING,
    VERIFYING,
    READY,
    CANCELLED,
    ERROR,
}

data class LlmModelPreset(
    val id: String,
    val displayName: String,
    val fileName: String,
    val downloadUrl: String,
    val approxSizeMb: Int,
    val minRecommendedRamMb: Int,
    val expectedSha256: String? = null,
)

data class ModelDownloadState(
    val phase: ModelDownloadPhase = ModelDownloadPhase.IDLE,
    val activePresetId: String? = null,
    val progressPercent: Int = 0,
    val downloadedBytes: Long = 0L,
    val totalBytes: Long = 0L,
    val message: String = "Select a local GGUF model to download",
)

/**
 * Downloads and verifies quantized `.gguf` weights into persistent `filesDir/hoshino-container/models/`
 * using temporary `.part` staging, disk-headroom checks, and GGUF magic header + optional SHA-256 verification.
 */
object ModelDownloadManager {
    private const val SAFETY_DISK_HEADROOM_BYTES = 350L * 1024L * 1024L
    private const val CONNECT_TIMEOUT_MS = 15_000
    private const val READ_TIMEOUT_MS = 30_000

    val PRESETS: List<LlmModelPreset> = listOf(
        LlmModelPreset(
            id = "qwen2.5-0.5b-q4",
            displayName = "Qwen2.5-0.5B-Instruct (Q4_K_M)",
            fileName = "qwen2.5-0.5b-instruct-q4_k_m.gguf",
            downloadUrl = "https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf",
            approxSizeMb = 398,
            minRecommendedRamMb = 3072,
        ),
        LlmModelPreset(
            id = "qwen2.5-1.5b-q4",
            displayName = "Qwen2.5-1.5B-Instruct (Q4_K_M)",
            fileName = "qwen2.5-1.5b-instruct-q4_k_m.gguf",
            downloadUrl = "https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf",
            approxSizeMb = 986,
            minRecommendedRamMb = 6144,
        ),
    )

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val _downloadState = MutableStateFlow(ModelDownloadState())
    val downloadState: StateFlow<ModelDownloadState> = _downloadState.asStateFlow()

    @Volatile
    private var activeJob: Job? = null

    fun startDownload(context: Context, preset: LlmModelPreset) {
        val appContext = context.applicationContext
        activeJob?.cancel()
        activeJob = scope.launch {
            val modelsDir = ContainerFilesystemLayout.modelsDir(appContext).apply { mkdirs() }
            val targetFile = File(modelsDir, preset.fileName)
            val partFile = File(modelsDir, "${preset.fileName}.part")

            if (!hasSufficientDiskSpace(modelsDir, preset.approxSizeMb)) {
                _downloadState.value = ModelDownloadState(
                    phase = ModelDownloadPhase.ERROR,
                    activePresetId = preset.id,
                    message = "Insufficient storage (needs ~${preset.approxSizeMb + 350} MB free).",
                )
                return@launch
            }

            _downloadState.value = ModelDownloadState(
                phase = ModelDownloadPhase.DOWNLOADING,
                activePresetId = preset.id,
                progressPercent = 0,
                message = "Connecting to HuggingFace for ${preset.fileName}...",
            )

            try {
                var conn = (URL(preset.downloadUrl).openConnection() as HttpURLConnection).apply {
                    requestMethod = "GET"
                    instanceFollowRedirects = true
                    connectTimeout = CONNECT_TIMEOUT_MS
                    readTimeout = READ_TIMEOUT_MS
                    setRequestProperty("User-Agent", "Hoshino-Android-LLM")
                }

                // Follow cross-host redirects manually if CDN issues a signed redirect
                var redirects = 0
                while (conn.responseCode in 300..399 && redirects < 6) {
                    val location = conn.getHeaderField("Location") ?: break
                    conn.disconnect()
                    conn = (URL(location).openConnection() as HttpURLConnection).apply {
                        requestMethod = "GET"
                        instanceFollowRedirects = true
                        connectTimeout = CONNECT_TIMEOUT_MS
                        readTimeout = READ_TIMEOUT_MS
                        setRequestProperty("User-Agent", "Hoshino-Android-LLM")
                    }
                    redirects++
                }

                try {
                    if (conn.responseCode !in 200..299) {
                        throw IllegalStateException("HTTP ${conn.responseCode} downloading GGUF")
                    }

                    val total = conn.contentLengthLong.takeIf { it > 0 }
                        ?: (preset.approxSizeMb.toLong() * 1024L * 1024L)
                    val digest = MessageDigest.getInstance("SHA-256")
                    var downloaded = 0L
                    val buf = ByteArray(64 * 1024)

                    if (partFile.exists()) partFile.delete()
                    conn.inputStream.use { input ->
                        FileOutputStream(partFile).use { output ->
                            while (isActive) {
                                val read = input.read(buf)
                                if (read < 0) break
                                output.write(buf, 0, read)
                                digest.update(buf, 0, read)
                                downloaded += read
                                val pct = if (total > 0L) {
                                    ((downloaded * 100L) / total).toInt().coerceIn(0, 100)
                                } else {
                                    0
                                }
                                _downloadState.update {
                                    it.copy(
                                        phase = ModelDownloadPhase.DOWNLOADING,
                                        progressPercent = pct,
                                        downloadedBytes = downloaded,
                                        totalBytes = total,
                                        message = "Downloading ${downloaded / (1024 * 1024)} / ${total / (1024 * 1024)} MB",
                                    )
                                }
                            }
                            output.fd.sync()
                        }
                    }

                    if (!isActive) {
                        partFile.delete()
                        _downloadState.value = ModelDownloadState(
                            phase = ModelDownloadPhase.CANCELLED,
                            activePresetId = preset.id,
                            message = "Model download cancelled",
                        )
                        return@launch
                    }

                    _downloadState.update {
                        it.copy(phase = ModelDownloadPhase.VERIFYING, progressPercent = 100, message = "Verifying GGUF integrity...")
                    }
                    if (!verifyGgufHeader(partFile)) {
                        partFile.delete()
                        throw IllegalStateException("Downloaded payload failed GGUF magic header check")
                    }
                    val actualSha = digest.digest().joinToString("") { "%02x".format(it) }
                    if (!preset.expectedSha256.isNullOrBlank() &&
                        !actualSha.equals(preset.expectedSha256, ignoreCase = true)
                    ) {
                        partFile.delete()
                        throw IllegalStateException("SHA-256 mismatch for ${preset.fileName}")
                    }

                    if (targetFile.exists()) targetFile.delete()
                    if (!partFile.renameTo(targetFile)) {
                        partFile.copyTo(targetFile, overwrite = true)
                        partFile.delete()
                    }

                    HoshinoContainerManager.initializeLayout(appContext)
                    HoshinoContainerManager.appendLog(
                        ContainerLogLevel.INFO,
                        "LocalLLM",
                        "Model ready: ${targetFile.name} (${targetFile.length() / (1024 * 1024)} MB)",
                    )
                    _downloadState.value = ModelDownloadState(
                        phase = ModelDownloadPhase.READY,
                        activePresetId = preset.id,
                        progressPercent = 100,
                        downloadedBytes = targetFile.length(),
                        totalBytes = targetFile.length(),
                        message = "Downloaded ${targetFile.name}",
                    )
                } finally {
                    conn.disconnect()
                }
            } catch (_: CancellationException) {
                partFile.delete()
                _downloadState.value = ModelDownloadState(
                    phase = ModelDownloadPhase.CANCELLED,
                    activePresetId = preset.id,
                    message = "Model download cancelled",
                )
            } catch (err: Throwable) {
                partFile.delete()
                val msg = err.message ?: "Download failed"
                HoshinoContainerManager.appendLog(ContainerLogLevel.ERROR, "LocalLLM", msg)
                _downloadState.value = ModelDownloadState(
                    phase = ModelDownloadPhase.ERROR,
                    activePresetId = preset.id,
                    message = msg,
                )
            }
        }
    }

    fun cancelDownload() {
        activeJob?.cancel()
        activeJob = null
    }

    fun deleteModel(context: Context, fileName: String) {
        val appContext = context.applicationContext
        scope.launch {
            if (LlamaEngine.getLoadedModelName().equals(fileName, ignoreCase = true)) {
                LlamaEngine.unloadModel("Deleted model $fileName")
            }
            val modelsDir = ContainerFilesystemLayout.modelsDir(appContext)
            File(modelsDir, fileName).delete()
            File(modelsDir, "$fileName.part").delete()
            HoshinoContainerManager.initializeLayout(appContext)
        }
    }

    fun verifyGgufHeader(file: File): Boolean {
        if (!file.exists() || file.length() < 16L) return false
        return runCatching {
            file.inputStream().use { input ->
                val magic = ByteArray(4)
                val read = input.read(magic)
                read == 4 &&
                    magic[0] == 'G'.code.toByte() &&
                    magic[1] == 'G'.code.toByte() &&
                    magic[2] == 'U'.code.toByte() &&
                    magic[3] == 'F'.code.toByte()
            }
        }.getOrDefault(false)
    }

    private fun hasSufficientDiskSpace(dir: File, approxMb: Int): Boolean {
        return runCatching {
            val stats = StatFs(dir.absolutePath)
            val neededBytes = approxMb.toLong() * 1024L * 1024L + SAFETY_DISK_HEADROOM_BYTES
            stats.availableBytes >= neededBytes
        }.getOrDefault(true)
    }
}
