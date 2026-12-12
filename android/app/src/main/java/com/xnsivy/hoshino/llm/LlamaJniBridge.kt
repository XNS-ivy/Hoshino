package com.xnsivy.hoshino.llm

/**
 * JNI wrapper over native `libhoshino_llama_jni.so` (statically linked to `llama.cpp` when bundled).
 */
object LlamaJniBridge {
    @Volatile
    private var bridgeLoaded = false

    init {
        bridgeLoaded = runCatching {
            System.loadLibrary("hoshino_llama_jni")
            true
        }.getOrDefault(false)
    }

    fun isBridgeLoaded(): Boolean = bridgeLoaded

    fun isCompiledWithLlama(): Boolean {
        if (!bridgeLoaded) return false
        return runCatching { nativeIsCompiledWithLlama() }.getOrDefault(false)
    }

    fun getLastError(): String {
        if (!bridgeLoaded) return "libhoshino_llama_jni.so failed to load"
        return runCatching { nativeGetLastError() }.getOrDefault("")
    }

    fun getEstimatedRamMb(): Int {
        if (!bridgeLoaded) return 0
        return runCatching { nativeGetEstimatedRamMb() }.getOrDefault(0)
    }

    fun loadModel(modelPath: String, contextSize: Int = 2048, threads: Int = 4): Int {
        if (!bridgeLoaded) return -100
        return nativeLoadModel(modelPath, contextSize, threads)
    }

    fun unloadModel() {
        if (!bridgeLoaded) return
        runCatching { nativeUnloadModel() }
    }

    fun generateCompletion(
        prompt: String,
        maxTokens: Int = 384,
        temperature: Float = 0.25f,
        stopSeq: String = "<|im_end|>",
    ): String {
        if (!bridgeLoaded) return ""
        return nativeGenerateCompletion(prompt, maxTokens, temperature, stopSeq)
    }

    @JvmStatic
    private external fun nativeIsCompiledWithLlama(): Boolean

    @JvmStatic
    private external fun nativeGetLastError(): String

    @JvmStatic
    private external fun nativeGetEstimatedRamMb(): Int

    @JvmStatic
    private external fun nativeLoadModel(modelPath: String, contextSize: Int, threads: Int): Int

    @JvmStatic
    private external fun nativeUnloadModel()

    @JvmStatic
    private external fun nativeGenerateCompletion(
        prompt: String,
        maxTokens: Int,
        temperature: Float,
        stopSeq: String,
    ): String
}
