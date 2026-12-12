---
tags: [android, llm, downloader, gguf, sha256]
aliases: [ModelDownloadManager, LlmModelPreset]
updated: 2026-12-11
---

# 📥 `ModelDownloadManager.kt` — Quantized GGUF Model Downloader

> **Source**: [ModelDownloadManager.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/llm/ModelDownloadManager.kt)
> **Directory MOC**: [[android/llm/README|Local LLM MOC]]

## Curated Model Presets (`PRESETS`)
- `Qwen2.5-0.5B-Instruct (Q4_K_M)` (`qwen2.5-0.5b-instruct-q4_k_m.gguf`, `~398 MB`, recommended `>= 3 GB` RAM)
- `Qwen2.5-1.5B-Instruct (Q4_K_M)` (`qwen2.5-1.5b-instruct-q4_k_m.gguf`, `~986 MB`, recommended `>= 6 GB` RAM)

## Guarantees & Verification
- Checks `StatFs` disk quota with a `350 MB` safety headroom before starting downloads.
- Streams downloads to `.part` files with redirect handling and `CancellationException` cleanup (`cancelDownload()`).
- Verifies GGUF 4-byte magic header (`verifyGgufHeader()` checking `"GGUF"`) and optional SHA-256 digest before atomic rename into `filesDir/hoshino-container/models/`.
- Unloads active weights automatically when `deleteModel()` removes an active file.
