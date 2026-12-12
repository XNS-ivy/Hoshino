---
tags: [android, container, storage, pglite, ota]
aliases: [ContainerFilesystemLayout]
updated: 2026-12-11
---

# 📂 `ContainerFilesystemLayout.kt` — Persistent Storage & Slot A/B Layout

> **Source**: [ContainerFilesystemLayout.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt)
> **Directory MOC**: [[android/container/README|Container Runtime MOC]]

## Role & Scope
Manages Hoshino's internal app-private filesystem under `context.filesDir/hoshino-container`, strictly separating **persistent volumes** from **atomic Layer-2 OTA bundle slots** so OTA rollouts or rollbacks never overwrite WhatsApp auth sessions or PostgreSQL/PGlite state.

## Directory Layout & Key Helpers
- **Persistent Volumes**: `dataDir()` (`data/`), `pgDataDir()` (`pgdata/`), `modelsDir()` (`models/`), `tmpDir()` (`tmp/`), `logsDir()` (`logs/`).
- **Atomic Layer-2 OTA Slots**: `slotsDir()` (`slots/`), `slotDir(context, slot)` (`slots/slot_a/`, `slots/slot_b/`), `stagingDir()` (`ota_staging/`), `otaStateFile()` (`ota_state.json`).
- **Slot Payload Resolution**: `backendDirForSlot()` and `frontendDirForSlot()` resolve active backend/SPA assets cleanly (with legacy `legacyBackendDir()` / `legacyFrontendDir()` fallback).
- **OTA Persistence**: `loadOtaPersistedState()` & `saveOtaPersistedState()` manage active/previous `OtaSlot` JSON metadata.
- **Native Runtime & Entrypoint**:
  - `resolveNativeNodeLibrary()` locates Layer-1 APK `libnode.so` inside `applicationInfo.nativeLibraryDir` (SELinux W^X compliant on Android 10–15).
  - `resolveBackendEntrypoint()` selects `backend/backend.mjs` inside the active OTA slot.
  - `listGgufModels()` discovers local `.gguf` models inside `models/`.
  - `buildContainerEnv()` constructs isolated env vars (`PORT`, `HOSHINO_CONTAINER`, `HOSHINO_PGDATA`, `HOSHINO_DATA_DIR`, `HOSHINO_FRONTEND_DIR`, `LOCAL_LLM_URL`, `HOSHINO_CONTROL_TOKEN`) injected into `libnode.so`.
