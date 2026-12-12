---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-12
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt`

**Source**: [ContainerFilesystemLayout.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 218
- **Symbols**: 25

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ContainerFilesystemLayout` | `object` | [L12-L217](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L12-L217) | Manages Hoshino's isolated container filesystem inside app-private internal storage ('filesDir'). Separates **persistent storage** ('pgdata/', 'data/', 'models/', 'logs/') from **mutable Layer-2 OTA slots** ('slots/slot_a/', 'slots/slot_b/') so atomic OTA swap |
| `rootDir` | `fun` | [L15-L18](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L15-L18) | `fun rootDir(context: Context): File = File(context.filesDir, CONTAINER_FOLDER)` |
| `rootfsDir` | `fun` | [L17-L20](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L17-L20) | `fun rootfsDir(context: Context): File = File(rootDir(context), "rootfs")` |
| `runtimeDir` | `fun` | [L18-L21](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L18-L21) | `fun runtimeDir(context: Context): File = File(rootDir(context), "runtime")` |
| `slotsDir` | `fun` | [L19-L22](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L19-L22) | `fun slotsDir(context: Context): File = File(rootDir(context), "slots")` |
| `slotDir` | `fun` | [L20-L25](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L20-L25) | `fun slotDir(context: Context, slot: OtaSlot): File = File(slotsDir(context), slot.folderName())` |
| `stagingDir` | `fun` | [L21-L25](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L21-L25) | `fun stagingDir(context: Context): File = File(rootDir(context), "ota_staging")` |
| `otaStateFile` | `fun` | [L22-L25](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L22-L25) | `fun otaStateFile(context: Context): File = File(rootDir(context), "ota_state.json")` |
| `dataDir` | `fun` | [L25-L28](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L25-L28) | Persistent volumes surviving Layer-2 OTA switches |
| `pgDataDir` | `fun` | [L26-L29](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L26-L29) | `fun pgDataDir(context: Context): File = File(rootDir(context), "pgdata")` |
| `modelsDir` | `fun` | [L27-L32](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L27-L32) | `fun modelsDir(context: Context): File = File(rootDir(context), "models")` |
| `tmpDir` | `fun` | [L28-L32](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L28-L32) | `fun tmpDir(context: Context): File = File(rootDir(context), "tmp")` |
| `logsDir` | `fun` | [L29-L32](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L29-L32) | `fun logsDir(context: Context): File = File(rootDir(context), "logs")` |
| `legacyBackendDir` | `fun` | [L32-L43](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L32-L43) | Legacy non-slotted paths retained as fallback |
| `legacyFrontendDir` | `fun` | [L33-L43](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L33-L43) | `fun legacyFrontendDir(context: Context): File = File(rootDir(context), "frontend")` |
| `backendDirForSlot` | `fun` | [L35-L43](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L35-L43) | `fun backendDirForSlot(context: Context, slot: OtaSlot): File {` |
| `frontendDirForSlot` | `fun` | [L45-L53](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L45-L53) | `fun frontendDirForSlot(context: Context, slot: OtaSlot): File {` |
| `loadOtaPersistedState` | `fun` | [L55-L61](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L55-L61) | `fun loadOtaPersistedState(context: Context): OtaPersistedState {` |
| `saveOtaPersistedState` | `fun` | [L63-L67](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L63-L67) | `fun saveOtaPersistedState(context: Context, state: OtaPersistedState) {` |
| `ensureInitialized` | `fun` | [L72-L132](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L72-L132) | Ensures every persistent + slot container directory exists and returns a snapshot. |
| `listGgufModels` | `fun` | [L134-L141](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L134-L141) | `fun listGgufModels(modelsDir: File): List<String> {` |
| `resolveNativeNodeLibrary` | `fun` | [L146-L150](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L146-L150) | Resolves Layer-1 APK 'libnode.so' inside read-only nativeLibraryDir (SELinux execute-safe on Android 10–15). |
| `resolveRuntimeExecutable` | `fun` | [L155-L160](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L155-L160) | Legacy helper checking 'runtime/' folder binaries cleanly. |
| `resolveBackendEntrypoint` | `fun` | [L165-L175](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L165-L175) | Resolves the backend JS entrypoint staged inside the active OTA slot ('backend/backend.mjs' first). |
| `buildContainerEnv` | `fun` | [L180-L216](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L180-L216) | Constructs an isolated environment map injected into 'libnode.so' inside the ':container' service process. |
