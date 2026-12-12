---
tags: [android, container, config]
aliases: [ContainerConfig, ContainerRuntimeMode]
updated: 2026-12-11
---

# ⚙️ `ContainerConfig.kt` — Runtime, LLM & OTA Configuration

> **Source**: [ContainerConfig.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerConfig.kt)
> **Directory MOC**: [[android/container/README|Container Runtime MOC]]

## Role & Scope
Holds immutable runtime configuration governing self-hosted vs remote console execution, local `llama.cpp` loopback routing, GitHub Releases OTA tracking, and Sakura Sharp theme parity.

## Exports & Methods
- `enum class ContainerRuntimeMode` (`LOCAL_CONTAINER`, `REMOTE_HOST`): Switches between embedded `:container` execution and external Hoshino WebUI hosts.
- `data class ContainerConfig`: Stores backend port, remote host, `localLlmPort` (default `8081`), `githubRepoSlug`, and `themeMode` (`ThemeMode.DARK` default).
- `resolveBackendBaseUrl(): String`: Resolves the active HTTP backend origin according to `runtimeMode`.
- `resolveLocalLlmBaseUrl(): String`: Resolves the loopback OpenAI-compatible local LLM endpoint URL (`http://127.0.0.1:<localLlmPort>`).
- `resolveConsoleUrl(): String`: Resolves the Web Console entry URL loaded inside WebView (`WebConsoleScreen`).

## Verified Tests
- [ContainerConfigTest.kt](../../../android/app/src/test/java/com/xnsivy/hoshino/container/ContainerConfigTest.kt) verifies backend URL resolution, local LLM loopback resolution, and console URL routing.
