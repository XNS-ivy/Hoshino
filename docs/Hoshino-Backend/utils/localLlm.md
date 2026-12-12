---
tags: [memory, backend, utils, local-llm, android, privacy]
aliases: [LocalLlm, localLlm.ts, Loopback Inference Client]
updated: 2026-12-11
---

# 🧠 Local LLM Client (`src/utils/localLlm.ts`)

> **Source Code**: [localLlm.ts](../../../Hoshino-Backend/src/utils/localLlm.ts)
> **Directory MOC**: [[Hoshino-Backend/utils/README|Backend Utilities MOC]]

## Role & Architectural Scope
Privacy-first HTTP client communicating strictly with an OpenAI-compatible local inference server (default `http://127.0.0.1:8081`, configurable via `LOCAL_LLM_URL` and `LOCAL_LLM_MODEL`), built for Android/desktop small LLMs (`Qwen2.5-0.5B/1.5B`) cleanly separate from cloud Gemini `src/utils/ai.ts`.

## Exports & Interfaces
- `LocalLlmMessage`, `LocalLlmConfig`, `LocalLlmHealth`, `LocalLlmCompletionOptions`, `LocalLlmCompletionResult`
- `LocalLlmUnavailableError`: Thrown cleanly when the local inference endpoint refuses connections, times out, or returns an error payload (routes map this to HTTP `503` `{ code: "LOCAL_LLM_UNAVAILABLE" }` without triggering Crashlytics errors).
- `resolveLocalLlmConfig(endpointOverride?, modelOverride?): LocalLlmConfig`: Normalizes URL and rejects non-HTTP(S) schemes.
- `probeLocalLlmHealth(timeoutMs = 1500, fetchImpl = fetch, endpointOverride?): Promise<LocalLlmHealth>`: Non-throwing health probe checking `/health` with `404` fallback to `/v1/models`.
- `completeLocalChat(messages, options?): Promise<LocalLlmCompletionResult>`: POSTs to `/v1/chat/completions` with `AbortController` timeout (`25s` default) and parses `choices[0].message.content`.
