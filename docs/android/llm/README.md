---
tags: [moc, android, llm, llama-cpp, privacy-triage]
aliases: [Android Local LLM MOC, Local LLM]
updated: 2026-12-11
---

# 🤖 `llm/` — Privacy-First On-Device `llama.cpp` Engine & Offline Triage

> **Parent MOC**: [[android/README|Hoshino Android MOC]] · **Architecture Plan**: [[architecture/android-version|Android Version Plan]]
> **Source Folder**: [llm/](../../../android/app/src/main/java/com/xnsivy/hoshino/llm/) · **Native JNI**: [llama_jni.cpp](../../../android/app/src/main/cpp/llama_jni.cpp)

## Role & Architecture
Executes **Idea 4 Privacy-First On-Device LLM** completely offline inside the main app process, powering both `Hoshino-Backend` (`LOCAL_LLM_URL=http://127.0.0.1:8081` for WebUI **Summarize Unread** & **Crashlytics Triage**) and offline Kotlin log recovery when the container runtime fails to start.

```mermaid
flowchart LR
    WEB["Node.js Container<br/>(localLlm.ts)"] -->|"HTTP 127.0.0.1:8081"| HTTP["[[android/llm/LocalLlmHttpServer|LocalLlmHttpServer]]"]
    TRI["[[android/llm/OfflineLogTriageAnalyzer|OfflineLogTriageAnalyzer]]"] --> ENG
    HTTP --> ENG["[[android/llm/LlamaEngine|LlamaEngine]]"]
    DL["[[android/llm/ModelDownloadManager|ModelDownloadManager]]"] -->|"filesDir/.../models/*.gguf"| ENG
    ENG --> JNI["[[android/llm/LlamaJniBridge|LlamaJniBridge]] (libhoshino_llama_jni.so)"]
```

## Module Index
| File | Memory Note | Role |
| :--- | :--- | :--- |
| [LlamaJniBridge.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaJniBridge.kt) | [[android/llm/LlamaJniBridge\|LlamaJniBridge]] | JNI bindings over `libhoshino_llama_jni.so` (`llama_jni.cpp` + conditional stub standby) |
| [LlamaEngine.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LlamaEngine.kt) | [[android/llm/LlamaEngine\|LlamaEngine]] | Mutex-guarded inference runner, ChatML prompt formatter, `ActivityManager` RAM guard & idle auto-unload |
| [ModelDownloadManager.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/llm/ModelDownloadManager.kt) | [[android/llm/ModelDownloadManager\|ModelDownloadManager]] | Streaming HuggingFace Qwen2.5 `.gguf.part` downloader, disk headroom check, GGUF magic header & SHA-256 check |
| [LocalLlmHttpServer.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LocalLlmHttpServer.kt) | [[android/llm/LocalLlmHttpServer\|LocalLlmHttpServer]] | Loopback `127.0.0.1:8081` HTTP server (`/health`, `/v1/models`, `/v1/chat/completions`) |
| [OfflineLogTriageAnalyzer.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/llm/OfflineLogTriageAnalyzer.kt) | [[android/llm/OfflineLogTriageAnalyzer\|OfflineLogTriageAnalyzer]] | Hybrid deterministic signature classifier + redacted local GGUF triage & remediation actions |
