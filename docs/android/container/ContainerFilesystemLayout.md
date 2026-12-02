---
tags: [android, container, filesystem, sandbox]
aliases: [ContainerFilesystemLayout]
updated: 2026-12-02
---

# 🗂️ `ContainerFilesystemLayout.kt` — Internal Container Filesystem Sandbox

> **Source**: [ContainerFilesystemLayout.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt)

---

## 🎯 Architectural Role
Provisions an app-private sandbox under `context.filesDir/hoshino-container/` (`CONTAINER_FOLDER = "hoshino-container"`) so embedded ARM64 runtimes, backend bundles, Vite static assets, and database storage operate without requiring external storage permissions.

---

## 🔧 Functions

| Function | Signature | Behavior |
| :--- | :--- | :--- |
| Directory Accessors | `rootDir`, `rootfsDir`, `runtimeDir`, `backendDir`, `frontendDir`, `pgDataDir`, `tmpDir`, `logsDir(context: Context): File` | Resolves subdirectories under `filesDir/hoshino-container/` |
| `ensureInitialized` | `ensureInitialized(context: Context): ContainerDirectoriesSnapshot` | Calls `mkdirs()` on all 8 directories, detects runtime executable, backend entrypoint, and `frontend/index.html`, returning a [[android/container/ContainerState\|ContainerDirectoriesSnapshot]] |
| `resolveRuntimeExecutable` | `resolveRuntimeExecutable(runtimeDir: File): File?` | Checks candidates `bun`, `node`, `libnode_runtime.so` inside `runtime/` (`isFile`) |
| `resolveBackendEntrypoint` | `resolveBackendEntrypoint(backendDir: File): File?` | Checks `dist/index.js`, `index.js`, `src/index.ts` inside `backend/` (`isFile`) |
| `buildContainerEnv` | `buildContainerEnv(context: Context, config: ContainerConfig): Map<String, String>` | Builds isolated env map (`HOME`, `TMPDIR`, `PORT`, `HOSHINO_CONTAINER="1"`, `HOSHINO_ROOTFS`, `HOSHINO_DATA_DIR`, `HOSHINO_PGDATA`, `HOSHINO_FRONTEND_DIR`, `PATH`) |
