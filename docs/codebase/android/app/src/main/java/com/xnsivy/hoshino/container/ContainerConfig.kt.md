---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-12
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/ContainerConfig.kt`

**Source**: [ContainerConfig.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerConfig.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 78
- **Symbols**: 5

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ContainerRuntimeMode` | `class` | [L6-L12](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerConfig.kt#L6-L12) | Execution mode for the Hoshino Android container shell. |
| `ContainerConfig` | `class` | [L17-L66](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerConfig.kt#L17-L66) | Immutable configuration governing container ports, networking mode, local LLM loopback, OTA repo, and theme. |
| `resolveBackendBaseUrl` | `fun` | [L32-L37](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerConfig.kt#L32-L37) | Resolves the backend API base URL according to [runtimeMode]. |
| `resolveLocalLlmBaseUrl` | `fun` | [L42-L65](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerConfig.kt#L42-L65) | Resolves the loopback OpenAI-compatible local LLM endpoint URL. |
| `resolveConsoleUrl` | `fun` | [L47-L65](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerConfig.kt#L47-L65) | Resolves the Web Console entry URL loaded inside [com.xnsivy.hoshino.ui.screens.WebConsoleScreen]. |
