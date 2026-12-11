---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-11
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/ContainerConfig.kt`

**Source**: [ContainerConfig.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerConfig.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 64
- **Symbols**: 4

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ContainerRuntimeMode` | `class` | [L6-L12](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerConfig.kt#L6-L12) | Execution mode for the Hoshino Android container shell. |
| `ContainerConfig` | `class` | [L17-L56](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerConfig.kt#L17-L56) | Immutable configuration governing container ports, networking mode, and wake-lock behavior. |
| `resolveBackendBaseUrl` | `fun` | [L27-L32](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerConfig.kt#L27-L32) | Resolves the backend API base URL according to [runtimeMode]. |
| `resolveConsoleUrl` | `fun` | [L37-L55](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerConfig.kt#L37-L55) | Resolves the Web Console entry URL loaded inside [com.xnsivy.hoshino.ui.screens.WebConsoleScreen]. |
