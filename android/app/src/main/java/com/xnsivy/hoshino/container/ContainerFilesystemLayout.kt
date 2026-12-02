package com.xnsivy.hoshino.container

import android.content.Context
import java.io.File

/**
 * Manages Hoshino's isolated container filesystem inside app-private internal storage (`filesDir`).
 *
 * Directory structure mirrors a self-contained runtime root so future phases can unpack
 * ARM64 runtime binaries (Node/Bun/FFmpeg/PGlite), compiled backend bundles, and Vite static assets
 * without requiring legacy external storage permissions.
 */
object ContainerFilesystemLayout {
    private const val CONTAINER_FOLDER = "hoshino-container"

    fun rootDir(context: Context): File = File(context.filesDir, CONTAINER_FOLDER)

    fun rootfsDir(context: Context): File = File(rootDir(context), "rootfs")
    fun runtimeDir(context: Context): File = File(rootDir(context), "runtime")
    fun backendDir(context: Context): File = File(rootDir(context), "backend")
    fun frontendDir(context: Context): File = File(rootDir(context), "frontend")
    fun pgDataDir(context: Context): File = File(rootDir(context), "pgdata")
    fun tmpDir(context: Context): File = File(rootDir(context), "tmp")
    fun logsDir(context: Context): File = File(rootDir(context), "logs")

    /**
     * Ensures every container subdirectory exists and returns an inspection snapshot.
     */
    fun ensureInitialized(context: Context): ContainerDirectoriesSnapshot {
        val dirs = listOf(
            rootDir(context),
            rootfsDir(context),
            runtimeDir(context),
            backendDir(context),
            frontendDir(context),
            pgDataDir(context),
            tmpDir(context),
            logsDir(context)
        )
        dirs.forEach { dir ->
            if (!dir.exists()) {
                dir.mkdirs()
            }
        }

        val runtime = runtimeDir(context)
        val backend = backendDir(context)
        val frontend = frontendDir(context)

        val runtimeCandidate = resolveRuntimeExecutable(runtime)
        val backendCandidate = resolveBackendEntrypoint(backend)
        val frontendIndex = File(frontend, "index.html")

        return ContainerDirectoriesSnapshot(
            containerRootPath = rootDir(context).absolutePath,
            rootfsPath = rootfsDir(context).absolutePath,
            runtimePath = runtime.absolutePath,
            backendPath = backend.absolutePath,
            frontendPath = frontend.absolutePath,
            pgDataPath = pgDataDir(context).absolutePath,
            tmpPath = tmpDir(context).absolutePath,
            logsPath = logsDir(context).absolutePath,
            runtimeBinaryDetected = runtimeCandidate != null,
            backendEntryDetected = backendCandidate != null,
            frontendDistDetected = frontendIndex.isFile,
            runtimeBinaryName = runtimeCandidate?.name
        )
    }

    /**
     * Resolves an embedded JS/TS runtime executable inside `runtime/`.
     */
    fun resolveRuntimeExecutable(runtimeDir: File): File? {
        val candidates = listOf("bun", "node", "libnode_runtime.so")
        return candidates
            .map { File(runtimeDir, it) }
            .firstOrNull { it.isFile }
    }

    /**
     * Resolves the backend server entrypoint staged inside `backend/`.
     */
    fun resolveBackendEntrypoint(backendDir: File): File? {
        val candidates = listOf(
            "dist/index.js",
            "index.js",
            "src/index.ts"
        )
        return candidates
            .map { File(backendDir, it) }
            .firstOrNull { it.isFile }
    }

    /**
     * Constructs an isolated environment map injected into child processes spawned by the container.
     */
    fun buildContainerEnv(
        context: Context,
        config: ContainerConfig
    ): Map<String, String> {
        val rootfs = rootfsDir(context)
        val tmp = tmpDir(context)
        val runtime = runtimeDir(context)
        return mapOf(
            "HOME" to rootfs.absolutePath,
            "TMPDIR" to tmp.absolutePath,
            "PORT" to config.backendPort.toString(),
            "HOSHINO_CONTAINER" to "1",
            "HOSHINO_ROOTFS" to rootfs.absolutePath,
            "HOSHINO_DATA_DIR" to rootDir(context).absolutePath,
            "HOSHINO_PGDATA" to pgDataDir(context).absolutePath,
            "HOSHINO_FRONTEND_DIR" to frontendDir(context).absolutePath,
            "PATH" to "${runtime.absolutePath}:/system/bin:/system/xbin"
        )
    }
}
