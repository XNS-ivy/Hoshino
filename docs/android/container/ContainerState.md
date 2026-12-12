---
tags: [android, container, state, ota, llm]
aliases: [ContainerState, OtaState, ThemeMode, OtaSlot]
updated: 2026-12-11
---

# 🧬 `ContainerState.kt` — Unified Runtime, OTA & LLM Snapshot

> **Source**: [ContainerState.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerState.kt)
> **Directory MOC**: [[android/container/README|Container Runtime MOC]]

## Role & Scope
Defines the immutable state machine models shared across [[android/container/HoshinoContainerManager|HoshinoContainerManager]], [[android/bridge/HoshinoWebBridge|HoshinoWebBridge]], and Jetpack Compose screens under [[android/ui/README|ui/README]].

## Key Models & Enums
- `enum class ThemeMode` (`DARK`, `LIGHT`): Synchronized Dark/Light palette token mode mirroring WebUI `hoshino.theme`.
- `enum class OtaSlot` (`SLOT_A`, `SLOT_B`): Dual A/B slot identifier with `other()` and `folderName()` (`"slot_a"` / `"slot_b"`).
- `enum class OtaPhase`: Lifecycle stages for GitHub Releases Layer-2 OTA check, download, SHA-256 verification, slot swap, and 30s health rollback.
- `enum class ContainerStatus` & `ContainerLogLevel` / `data class ContainerLogEntry`: Container supervisor phase and structured bounded log model.
- `data class OtaState`: Live OTA status, release metadata, active/pending slots, SHA-256 verification state, and rollback banner state.
- `data class LocalLlmUiState`: Loopback `127.0.0.1:8081` local AI status, active GGUF model metadata, idle unload toggle, and prompt triage flags.
- `data class ContainerDirectoriesSnapshot`: Readiness flags for persistent folders (`pgdata/`, `data/`, `models/`, `logs/`) and slotted Layer-2 payloads.
- `data class ContainerState`: Unified top-level snapshot emitted via `StateFlow`.
