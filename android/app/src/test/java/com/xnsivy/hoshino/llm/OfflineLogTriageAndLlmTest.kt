package com.xnsivy.hoshino.llm

import com.xnsivy.hoshino.container.ContainerConfig
import com.xnsivy.hoshino.container.ContainerDirectoriesSnapshot
import com.xnsivy.hoshino.container.ContainerLogEntry
import com.xnsivy.hoshino.container.ContainerLogLevel
import com.xnsivy.hoshino.container.ContainerState
import com.xnsivy.hoshino.container.OtaPhase
import com.xnsivy.hoshino.container.OtaSlot
import com.xnsivy.hoshino.container.OtaState
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File
import java.nio.file.Files

class OfflineLogTriageAndLlmTest {

    @Test
    fun formatChatMlPrompt_buildsQwenChatMlTurns() {
        val prompt = LlamaEngine.formatChatMlPrompt(
            listOf(
                LlmChatMessage(role = "system", content = "You summarize logs."),
                LlmChatMessage(role = "user", content = "Why did port 3040 fail?"),
            ),
        )
        assertTrue(prompt.contains("<|im_start|>system\nYou summarize logs.<|im_end|>"))
        assertTrue(prompt.contains("<|im_start|>user\nWhy did port 3040 fail?<|im_end|>"))
        assertTrue(prompt.endsWith("<|im_start|>assistant\n"))
    }

    @Test
    fun resolveTargetModelFile_prefersSmallerPresetOrExplicitMatch() {
        val dir = Files.createTempDirectory("hoshino_llm_models_").toFile()
        try {
            val small = File(dir, "qwen2.5-0.5b-instruct-q4_k_m.gguf").apply {
                writeBytes(ByteArray(2 * 1024 * 1024))
            }
            val larger = File(dir, "qwen2.5-1.5b-instruct-q4_k_m.gguf").apply {
                writeBytes(ByteArray(2 * 1024 * 1024))
            }

            assertEquals(small.name, LlamaEngine.resolveTargetModelFile(dir, "")?.name)
            assertEquals(larger.name, LlamaEngine.resolveTargetModelFile(dir, "1.5b")?.name)
        } finally {
            dir.deleteRecursively()
        }
    }

    @Test
    fun localLlmHttpServer_parsesAndFormatsOpenAiContracts() {
        val req = LocalLlmHttpServer.parseChatCompletionRequest(
            """
            {
              "model": "qwen2.5-0.5b",
              "max_tokens": 256,
              "temperature": 0.2,
              "messages": [
                {"role": "system", "content": "Concise answer."},
                {"role": "user", "content": "Ping"}
              ]
            }
            """.trimIndent(),
        )
        assertNotNull(req)
        assertEquals("qwen2.5-0.5b", req!!.model)
        assertEquals(256, req.maxTokens)
        assertEquals(2, req.messages.size)

        val respJson = JSONObject(
            LocalLlmHttpServer.buildChatCompletionResponseJson(
                LlmCompletionOutput(
                    text = "Pong",
                    model = "qwen2.5-0.5b-instruct-q4_k_m.gguf",
                    durationMs = 420L,
                    promptTokensEstimate = 12,
                    completionTokensEstimate = 1,
                ),
            ),
        )
        assertEquals("chat.completion", respJson.getString("object"))
        assertEquals(
            "Pong",
            respJson.getJSONArray("choices").getJSONObject(0).getJSONObject("message").getString("content"),
        )
        assertEquals(13, respJson.getJSONObject("usage").getInt("total_tokens"))
    }

    @Test
    fun offlineLogTriageAnalyzer_detectsCoreFaultSignaturesAndRedactsPii() {
        val readyDirs = ContainerDirectoriesSnapshot(
            runtimeBinaryDetected = true,
            backendEntryDetected = true,
        )

        val portConflictState = ContainerState(
            config = ContainerConfig(backendPort = 3040),
            directories = readyDirs,
            logs = listOf(
                ContainerLogEntry(
                    id = 1L,
                    timestamp = "12:00:01",
                    level = ContainerLogLevel.ERROR,
                    source = "Node",
                    message = "Error: listen EADDRINUSE: address already in use 127.0.0.1:3040",
                ),
            ),
        )
        val portReport = OfflineLogTriageAnalyzer.classifyDeterministic(portConflictState)
        assertEquals("EADDRINUSE", portReport.code)
        assertEquals(TriageRemediationAction.SWITCH_PORT, portReport.recommendedAction)
        assertTrue(portReport.matchedEvidence.isNotEmpty())

        val oomState = ContainerState(
            directories = readyDirs,
            logs = listOf(
                ContainerLogEntry(
                    id = 2L,
                    timestamp = "12:01:00",
                    level = ContainerLogLevel.ERROR,
                    source = "Node",
                    message = "FATAL ERROR: JavaScript heap out of memory (ENOMEM)",
                ),
            ),
        )
        val oomReport = OfflineLogTriageAnalyzer.classifyDeterministic(oomState)
        assertEquals("ENOMEM", oomReport.code)
        assertEquals(TriageRemediationAction.UNLOAD_LLM_AND_RESTART, oomReport.recommendedAction)

        val rollbackState = ContainerState(
            directories = readyDirs.copy(backendEntryDetected = false),
            ota = OtaState(activeSlot = OtaSlot.SLOT_B, previousSlot = OtaSlot.SLOT_A, phase = OtaPhase.ROLLED_BACK),
        )
        val slotReport = OfflineLogTriageAnalyzer.classifyDeterministic(rollbackState)
        assertEquals("SLOT_BOOT_FAILURE", slotReport.code)
        assertEquals(TriageRemediationAction.ROLLBACK_SLOT, slotReport.recommendedAction)

        val redacted = OfflineLogTriageAnalyzer.buildRedactedExcerpt(
            logs = listOf(
                ContainerLogEntry(
                    id = 3L,
                    timestamp = "12:02:00",
                    level = ContainerLogLevel.INFO,
                    source = "WA",
                    message = "Sync user 6281234567890 email sensei@example.com failed",
                ),
            ),
            statusMessage = "Error",
        )
        assertFalse(redacted.contains("6281234567890"))
        assertFalse(redacted.contains("sensei@example.com"))
        assertTrue(redacted.contains("[PHONE]"))
        assertTrue(redacted.contains("[EMAIL]"))
    }

    @Test
    fun verifyGgufHeader_validatesMagicBytes() {
        val dir = Files.createTempDirectory("hoshino_gguf_header_").toFile()
        try {
            val valid = File(dir, "ok.gguf").apply {
                writeBytes(byteArrayOf('G'.code.toByte(), 'G'.code.toByte(), 'U'.code.toByte(), 'F'.code.toByte()) + ByteArray(32))
            }
            val invalid = File(dir, "bad.gguf").apply {
                writeBytes("NOT_GGUF_HEADER_BYTES".toByteArray(Charsets.UTF_8))
            }
            assertTrue(ModelDownloadManager.verifyGgufHeader(valid))
            assertFalse(ModelDownloadManager.verifyGgufHeader(invalid))
        } finally {
            dir.deleteRecursively()
        }
    }
}
