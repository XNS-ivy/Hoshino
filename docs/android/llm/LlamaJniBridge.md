---
tags: [android, llm, jni, cpp, llama-cpp]
aliases: [LlamaJniBridge, llama_jni.cpp]
updated: 2026-12-11
---

# ⚙️ `LlamaJniBridge.kt` & `llama_jni.cpp` — `llama.cpp` NDK JNI Bridge

> **Kotlin**: [LlamaJniBridge.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaJniBridge.kt)
> **Native C++**: [llama_jni.cpp](../../../android/app/src/main/cpp/llama_jni.cpp) · [CMakeLists.txt](../../../android/app/src/main/cpp/CMakeLists.txt)

## Role & Scope
Loads `libhoshino_llama_jni.so` built with Android NDK (`CMakeLists.txt`). When `third_party/llama.cpp` is present (cloned cleanly during GitHub Actions CI or local NDK setup), `hoshino_llama_jni` compiles static `llama` + `ggml` with `HOSHINO_HAS_LLAMA_CPP=1` using the modern `llama_model_get_vocab()`, `llama_tokenize()`, `llama_vocab_is_eog()`, and `llama_sampler_chain_init()` C APIs. When absent locally, compiles safely in stub standby (`isCompiledWithLlama() == false`).

## API Surface
- `isBridgeLoaded()`, `isCompiledWithLlama()`
- `loadModel(modelPath, contextSize = 2048, threads = 4): Int`
- `generateCompletion(prompt, maxTokens = 384, temperature = 0.25f, stopSeq = "<|im_end|>"): String`
- `unloadModel()`, `getEstimatedRamMb()`, `getLastError()`
