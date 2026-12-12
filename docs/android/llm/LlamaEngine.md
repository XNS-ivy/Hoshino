---
tags: [android, llm, engine, chatml, memory-management]
aliases: [LlamaEngine, DeviceRamSnapshot]
updated: 2026-12-11
---

# 🧠 `LlamaEngine.kt` — Coroutine GGUF Engine & Auto-Unload Guard

> **Source**: [LlamaEngine.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt)
> **Directory MOC**: [[android/llm/README|Local LLM MOC]]

## Role & Capabilities
- **RAM Budget Protection (`readDeviceRam()`)**: Inspects `ActivityManager.MemoryInfo` and flags `isLowRamDevice` (`< 6144 MB` RAM) so Compose UI warns before loading large 1.5B weights.
- **Lazy Load & Serialized Inference (`loadModel()`, `generateChatCompletion()`)**: Guarded by a coroutine `Mutex` on `Dispatchers.IO`, keeping GGUF weights `mmap`-resident only while active.
- **5-Minute Idle & System Trim Unload (`unloadModel()`, `unloadModelAsync()`)**: Resets an idle timer driven by `ContainerConfig.autoUnloadLlmMinutes` (default `5m`) and also unloads on `HoshinoApplication.onTrimMemory(TRIM_MEMORY_BACKGROUND)` or `MainActivity.onDestroy()`.
- **Qwen2.5 ChatML Formatting (`formatChatMlPrompt()`)**: Serializes `system` / `user` / `assistant` turns into `<|im_start|>...<|im_end|>` prompts cleanly.
