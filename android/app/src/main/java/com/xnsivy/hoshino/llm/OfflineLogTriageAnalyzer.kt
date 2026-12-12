package com.xnsivy.hoshino.llm

import android.content.Context
import com.xnsivy.hoshino.container.ContainerLogEntry
import com.xnsivy.hoshino.container.ContainerLogLevel
import com.xnsivy.hoshino.container.ContainerState
import com.xnsivy.hoshino.container.OtaPhase

enum class TriageRemediationAction {
    SWITCH_PORT,
    FORCE_CLEAN_RESTART,
    ROLLBACK_SLOT,
    UNLOAD_LLM_AND_RESTART,
    OPEN_OTA_HUB,
}

data class OfflineTriageReport(
    val code: String,
    val title: String,
    val summary: String,
    val matchedEvidence: List<String>,
    val recommendedAction: TriageRemediationAction,
    val secondaryAction: TriageRemediationAction?,
    val usedLocalLlm: Boolean,
    val llmModelName: String?,
    val generatedAtMs: Long = System.currentTimeMillis(),
)

/**
 * Idea 4 Offline Kotlin Log Triage Engine (`SEC-AND-05`).
 * Executes cleanly even when `:container` (Node.js / WebUI) failed to boot by combining
 * deterministic fault signature matching with optional on-device `llama.cpp` reasoning.
 */
object OfflineLogTriageAnalyzer {

    suspend fun analyze(
        context: Context,
        state: ContainerState,
        preferLocalLlm: Boolean = true,
    ): OfflineTriageReport {
        val base = classifyDeterministic(state)
        if (!preferLocalLlm || !state.localLlm.offlineLogTriageEnabled) {
            return base
        }
        if (state.localLlm.detectedModels.isEmpty() || !LlamaJniBridge.isCompiledWithLlama()) {
            return base
        }

        val logExcerpt = buildRedactedExcerpt(state.logs, state.statusMessage)
        val req = LlmCompletionRequest(
            model = state.localLlm.activeModelName,
            maxTokens = 160,
            temperature = 0.15f,
            messages = listOf(
                LlmChatMessage(
                    role = "system",
                    content = "You triage self-hosted Node.js/PGlite Android container logs offline. In 2 concise sentences, explain the likely root cause and confirm the safest recovery step.",
                ),
                LlmChatMessage(
                    role = "user",
                    content = "Matched fault code: ${base.code}\nLogs:\n$logExcerpt",
                ),
            ),
        )

        val aiResult = LlamaEngine.generateChatCompletion(context, req)
        return aiResult.fold(
            onSuccess = { out ->
                base.copy(
                    summary = out.text,
                    usedLocalLlm = true,
                    llmModelName = out.model,
                )
            },
            onFailure = { base },
        )
    }

    /**
     * Pure deterministic fault classifier (runs offline with zero native dependencies).
     */
    fun classifyDeterministic(state: ContainerState): OfflineTriageReport {
        val recentLines = state.logs.takeLast(80)
        val combinedText = buildString {
            appendLine(state.statusMessage)
            recentLines.forEach { appendLine("[${it.level.name}] [${it.source}] ${it.message}") }
        }

        fun evidenceMatching(vararg needles: String): List<String> {
            return recentLines
                .asReversed()
                .filter { entry -> needles.any { n -> entry.message.contains(n, ignoreCase = true) } }
                .take(4)
                .map { "[${it.timestamp}] ${it.message.take(180)}" }
                .ifEmpty {
                    recentLines
                        .filter { it.level == ContainerLogLevel.ERROR || it.level == ContainerLogLevel.WARN }
                        .takeLast(3)
                        .map { "[${it.timestamp}] ${it.message.take(180)}" }
                }
        }

        return when {
            combinedText.contains("EADDRINUSE", ignoreCase = true) ||
                combinedText.contains("address already in use", ignoreCase = true) -> {
                OfflineTriageReport(
                    code = "EADDRINUSE",
                    title = "Backend Port Collision (:${state.config.backendPort})",
                    summary = "Another local daemon or stale socket already holds port ${state.config.backendPort}. Switching to port ${state.config.backendPort + 2} or forcing a clean :container process restart resolves the collision.",
                    matchedEvidence = evidenceMatching("EADDRINUSE", "already in use"),
                    recommendedAction = TriageRemediationAction.SWITCH_PORT,
                    secondaryAction = TriageRemediationAction.FORCE_CLEAN_RESTART,
                    usedLocalLlm = false,
                    llmModelName = null,
                )
            }

            combinedText.contains("ENOMEM", ignoreCase = true) ||
                combinedText.contains("out of memory", ignoreCase = true) ||
                combinedText.contains("Allocation failed", ignoreCase = true) -> {
                OfflineTriageReport(
                    code = "ENOMEM",
                    title = "Memory Budget Exhausted",
                    summary = "The isolated V8/PGlite runtime hit native heap limits. Unloading any resident GGUF LLM weights before restarting :container frees ~400-1000 MB RAM.",
                    matchedEvidence = evidenceMatching("ENOMEM", "out of memory", "Allocation failed"),
                    recommendedAction = TriageRemediationAction.UNLOAD_LLM_AND_RESTART,
                    secondaryAction = TriageRemediationAction.FORCE_CLEAN_RESTART,
                    usedLocalLlm = false,
                    llmModelName = null,
                )
            }

            !state.directories.runtimeBinaryDetected ||
                combinedText.contains("dlopen", ignoreCase = true) ||
                combinedText.contains("libnode.so", ignoreCase = true) -> {
                OfflineTriageReport(
                    code = "MISSING_LIBNODE",
                    title = "Layer-1 Native libnode.so Unavailable",
                    summary = "Layer-1 embedded Node runtime (libnode.so) was not detected inside APK nativeLibraryDir. Install a full CI-built arm64-v8a APK bundle.",
                    matchedEvidence = evidenceMatching("libnode", "dlopen", "Missing"),
                    recommendedAction = TriageRemediationAction.OPEN_OTA_HUB,
                    secondaryAction = TriageRemediationAction.FORCE_CLEAN_RESTART,
                    usedLocalLlm = false,
                    llmModelName = null,
                )
            }

            state.ota.phase == OtaPhase.ROLLED_BACK ||
                combinedText.contains("rollback", ignoreCase = true) ||
                combinedText.contains("Cannot find module", ignoreCase = true) ||
                !state.directories.backendEntryDetected -> {
                val standby = state.ota.previousSlot ?: state.ota.activeSlot.other()
                OfflineTriageReport(
                    code = "SLOT_BOOT_FAILURE",
                    title = "OTA Slot (${state.ota.activeSlot.folderName()}) Boot Failure",
                    summary = "The active JS slot failed /api/system/version readiness or is missing backend/backend.mjs. Roll back safely to ${standby.folderName()} without touching pgdata/.",
                    matchedEvidence = evidenceMatching("rollback", "Cannot find module", "Missing", "timeout"),
                    recommendedAction = TriageRemediationAction.ROLLBACK_SLOT,
                    secondaryAction = TriageRemediationAction.OPEN_OTA_HUB,
                    usedLocalLlm = false,
                    llmModelName = null,
                )
            }

            combinedText.contains("pglite", ignoreCase = true) ||
                combinedText.contains("ENOENT", ignoreCase = true) -> {
                OfflineTriageReport(
                    code = "PGLITE_STORAGE_WARN",
                    title = "PGlite / Sandbox Storage Warning",
                    summary = "Embedded PGlite or cache filesystem reported a startup error. Performing a clean :container restart flushes stale file locks safely.",
                    matchedEvidence = evidenceMatching("pglite", "ENOENT", "EACCES"),
                    recommendedAction = TriageRemediationAction.FORCE_CLEAN_RESTART,
                    secondaryAction = TriageRemediationAction.ROLLBACK_SLOT,
                    usedLocalLlm = false,
                    llmModelName = null,
                )
            }

            else -> {
                OfflineTriageReport(
                    code = "HEALTH_CHECK_OK",
                    title = "No Critical Boot Blocker Found",
                    summary = "Inspected ${state.logs.size} buffered container entries. Use Force Clean Restart if the backend appears unresponsive, or download a Qwen2.5 GGUF model under OTA & AI for deeper semantic diagnosis.",
                    matchedEvidence = evidenceMatching("error", "warn"),
                    recommendedAction = TriageRemediationAction.FORCE_CLEAN_RESTART,
                    secondaryAction = TriageRemediationAction.ROLLBACK_SLOT,
                    usedLocalLlm = false,
                    llmModelName = null,
                )
            }
        }
    }

    fun buildRedactedExcerpt(logs: List<ContainerLogEntry>, statusMessage: String): String {
        val tail = logs.takeLast(18).joinToString("\n") { entry ->
            "[${entry.level.name}] ${entry.source}: ${entry.message}"
        }
        val combined = "Status: $statusMessage\n$tail"
        return combined
            .replace(Regex("""[0-9]{10,15}"""), "[PHONE]")
            .replace(Regex("""[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+"""), "[EMAIL]")
            .take(1600)
    }
}
