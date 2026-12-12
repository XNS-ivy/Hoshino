---
tags: [android, llm, http, loopback, openai-compatible]
aliases: [LocalLlmHttpServer]
updated: 2026-12-11
---

# 🌐 `LocalLlmHttpServer.kt` — Loopback OpenAI-Compatible Server

> **Source**: [LocalLlmHttpServer.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/llm/LocalLlmHttpServer.kt)
> **Backend Consumer**: [[Hoshino-Backend/utils/localLlm|localLlm.ts]]

## Role & Routes
Binds strictly to `127.0.0.1` (`localLlmPort = 8081` default; never `0.0.0.0`) using a pure-Kotlin `ServerSocket` coroutine acceptor so the isolated `:container` Node.js backend reaches local GGUF inference safely without exposing LAN interfaces:
- `GET /health` -> `200 OK` (`status`, `available`, `nativeCompiled`, `modelLoaded`, `model`, `ramUsageMb`)
- `GET /v1/models` -> `200 OK` model inventory JSON
- `POST /v1/chat/completions` -> parses OpenAI payload (`parseChatCompletionRequest()`), delegates to [[android/llm/LlamaEngine|LlamaEngine]], returns OpenAI-compatible JSON (`buildChatCompletionResponseJson()`) or `503 Service Unavailable` error envelope.
