---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/utils/localLlm.ts`

**Source**: [localLlm.ts](../../../../../Hoshino-Backend/src/utils/localLlm.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 291
- **Symbols**: 12

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `LocalLlmMessage` | `interface` | [L1-L4](../../../../../Hoshino-Backend/src/utils/localLlm.ts#L1-L4) | `export interface LocalLlmMessage {` |
| `LocalLlmConfig` | `interface` | [L6-L9](../../../../../Hoshino-Backend/src/utils/localLlm.ts#L6-L9) | `export interface LocalLlmConfig {` |
| `LocalLlmHealth` | `interface` | [L11-L17](../../../../../Hoshino-Backend/src/utils/localLlm.ts#L11-L17) | `export interface LocalLlmHealth {` |
| `LocalLlmCompletionOptions` | `interface` | [L19-L26](../../../../../Hoshino-Backend/src/utils/localLlm.ts#L19-L26) | `export interface LocalLlmCompletionOptions {` |
| `LocalLlmCompletionResult` | `interface` | [L28-L35](../../../../../Hoshino-Backend/src/utils/localLlm.ts#L28-L35) | `export interface LocalLlmCompletionResult {` |
| `OpenAiChatResponse` | `interface` | [L37-L52](../../../../../Hoshino-Backend/src/utils/localLlm.ts#L37-L52) | `interface OpenAiChatResponse {` |
| `LocalLlmUnavailableError` | `class` | [L60-L68](../../../../../Hoshino-Backend/src/utils/localLlm.ts#L60-L68) | Error thrown when the local on-device LLM server (e.g. Android llama.cpp loopback) is unreachable or returns an error. |
| `LocalLlmUnavailableError.constructor` | `method` | [L63-L67](../../../../../Hoshino-Backend/src/utils/localLlm.ts#L63-L67) | `constructor(message: string, endpoint: string) {` |
| `resolveLocalLlmConfig` | `function` | [L73-L110](../../../../../Hoshino-Backend/src/utils/localLlm.ts#L73-L110) | Resolves and normalizes the OpenAI-compatible local inference endpoint and default model ID. |
| `fetchWithTimeout` | `function` | [L115-L133](../../../../../Hoshino-Backend/src/utils/localLlm.ts#L115-L133) | Executes an async fetch probe against the local LLM endpoint with a hard AbortController timeout. |
| `probeLocalLlmHealth` | `function` | [L138-L195](../../../../../Hoshino-Backend/src/utils/localLlm.ts#L138-L195) | Checks whether the local inference server is accepting connections cleanly without throwing. |
| `completeLocalChat` | `function` | [L200-L202](../../../../../Hoshino-Backend/src/utils/localLlm.ts#L200-L202) | Calls an OpenAI-compatible local '/v1/chat/completions' inference endpoint strictly on-device / loopback. |
