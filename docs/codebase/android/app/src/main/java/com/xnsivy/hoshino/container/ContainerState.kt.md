---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-12
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/ContainerState.kt`

**Source**: [ContainerState.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerState.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 143
- **Symbols**: 12

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ThemeMode` | `class` | [L6-L9](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerState.kt#L6-L9) | UI theme mode mirrored cleanly with WebUI's 'hoshino.theme' Dark/Light token palette. |
| `OtaSlot` | `class` | [L14-L21](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerState.kt#L14-L21) | Dual A/B slot identifier for atomic Layer-2 OTA updates. |
| `other` | `fun` | [L18-L37](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerState.kt#L18-L37) | `fun other(): OtaSlot = if (this == SLOT_A) SLOT_B else SLOT_A` |
| `folderName` | `fun` | [L20-L37](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerState.kt#L20-L37) | `fun folderName(): String = if (this == SLOT_A) "slot_a" else "slot_b"` |
| `OtaPhase` | `class` | [L26-L37](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerState.kt#L26-L37) | Lifecycle stage for Layer-2 OTA check, download, verification, swap, and health rollback. |
| `ContainerStatus` | `class` | [L42-L47](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerState.kt#L42-L47) | Lifecycle state machine for the self-hosted Hoshino Android container. |
| `ContainerLogLevel` | `class` | [L49-L54](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerState.kt#L49-L54) | `enum class ContainerLogLevel {` |
| `ContainerLogEntry` | `class` | [L56-L62](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerState.kt#L56-L62) | `data class ContainerLogEntry(` |
| `OtaState` | `class` | [L67-L80](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerState.kt#L67-L80) | Live state tracking GitHub Releases Layer-2 OTA staging, SHA-256 verification, and Slot A/B rollout. |
| `LocalLlmUiState` | `class` | [L85-L94](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerState.kt#L85-L94) | Live state for the local privacy-first LLM server (loopback '127.0.0.1:8081'). |
| `ContainerDirectoriesSnapshot` | `class` | [L99-L123](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerState.kt#L99-L123) | Snapshot describing staged sandbox directories, atomic OTA slots, and runtime/LLM payload presence. |
| `ContainerState` | `class` | [L128-L142](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerState.kt#L128-L142) | Observable UI and service state emitted by [HoshinoContainerManager]. |
