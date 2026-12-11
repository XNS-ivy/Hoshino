---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-11
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt`

**Source**: [ContainerFilesystemLayout.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 117
- **Symbols**: 13

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ContainerFilesystemLayout` | `object` | [L13-L116](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L13-L116) | Manages Hoshino's isolated container filesystem inside app-private internal storage ('filesDir'). Directory structure mirrors a self-contained runtime root so future phases can unpack ARM64 runtime binaries (Node/Bun/FFmpeg/PGlite), compiled backend bundles, a |
| `rootDir` | `fun` | [L16-L19](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L16-L19) | `fun rootDir(context: Context): File = File(context.filesDir, CONTAINER_FOLDER)` |
| `rootfsDir` | `fun` | [L18-L21](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L18-L21) | `fun rootfsDir(context: Context): File = File(rootDir(context), "rootfs")` |
| `runtimeDir` | `fun` | [L19-L22](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L19-L22) | `fun runtimeDir(context: Context): File = File(rootDir(context), "runtime")` |
| `backendDir` | `fun` | [L20-L23](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L20-L23) | `fun backendDir(context: Context): File = File(rootDir(context), "backend")` |
| `frontendDir` | `fun` | [L21-L24](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L21-L24) | `fun frontendDir(context: Context): File = File(rootDir(context), "frontend")` |
| `pgDataDir` | `fun` | [L22-L68](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L22-L68) | `fun pgDataDir(context: Context): File = File(rootDir(context), "pgdata")` |
| `tmpDir` | `fun` | [L23-L68](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L23-L68) | `fun tmpDir(context: Context): File = File(rootDir(context), "tmp")` |
| `logsDir` | `fun` | [L24-L68](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L24-L68) | `fun logsDir(context: Context): File = File(rootDir(context), "logs")` |
| `ensureInitialized` | `fun` | [L29-L68](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L29-L68) | Ensures every container subdirectory exists and returns an inspection snapshot. |
| `resolveRuntimeExecutable` | `fun` | [L73-L78](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L73-L78) | Resolves an embedded JS/TS runtime executable inside 'runtime/'. |
| `resolveBackendEntrypoint` | `fun` | [L83-L92](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L83-L92) | Resolves the backend server entrypoint staged inside 'backend/'. |
| `buildContainerEnv` | `fun` | [L97-L115](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt#L97-L115) | Constructs an isolated environment map injected into child processes spawned by the container. |
