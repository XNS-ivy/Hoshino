package com.xnsivy.hoshino.container

import android.content.Context
import java.io.File

/**
 * Manages Hoshino's isolated container filesystem inside app-private internal storage (`filesDir`).
 *
 * Separates **persistent storage** (`pgdata/`, `data/`, `models/`, `logs/`) from **mutable Layer-2 OTA slots**
 * (`slots/slot_a/`, `slots/slot_b/`) so atomic OTA swaps and rollbacks never wipe WhatsApp auth or media caches.
 */
object ContainerFilesystemLayout {
    private const val CONTAINER_FOLDER = "hoshino-container"

    fun rootDir(context: Context): File = File(context.filesDir, CONTAINER_FOLDER)

    fun rootfsDir(context: Context): File = File(rootDir(context), "rootfs")
    fun runtimeDir(context: Context): File = File(rootDir(context), "runtime")
    fun slotsDir(context: Context): File = File(rootDir(context), "slots")
    fun slotDir(context: Context, slot: OtaSlot): File = File(slotsDir(context), slot.folderName())
    fun stagingDir(context: Context): File = File(rootDir(context), "ota_staging")
    fun otaStateFile(context: Context): File = File(rootDir(context), "ota_state.json")

    // Persistent volumes surviving Layer-2 OTA switches
    fun dataDir(context: Context): File = File(rootDir(context), "data")
    fun pgDataDir(context: Context): File = File(rootDir(context), "pgdata")
    fun modelsDir(context: Context): File = File(rootDir(context), "models")
    fun tmpDir(context: Context): File = File(rootDir(context), "tmp")
    fun logsDir(context: Context): File = File(rootDir(context), "logs")

    // Legacy non-slotted paths retained as fallback
    fun legacyBackendDir(context: Context): File = File(rootDir(context), "backend")
    fun legacyFrontendDir(context: Context): File = File(rootDir(context), "frontend")

    fun backendDirForSlot(context: Context, slot: OtaSlot): File {
        val slotted = File(slotDir(context, slot), "backend")
        val legacy = legacyBackendDir(context)
        return if (resolveBackendEntrypoint(slotted) != null || resolveBackendEntrypoint(legacy) == null) {
            slotted
        } else {
            legacy
        }
    }

    fun frontendDirForSlot(context: Context, slot: OtaSlot): File {
        val slotted = File(slotDir(context, slot), "frontend")
        val legacy = legacyFrontendDir(context)
        return if (File(slotted, "index.html").isFile || !File(legacy, "index.html").isFile) {
            slotted
        } else {
            legacy
        }
    }

    fun loadOtaPersistedState(context: Context): OtaPersistedState {
        val file = otaStateFile(context)
        if (!file.isFile) return OtaPersistedState()
        return runCatching {
            OtaPersistedState.fromJsonString(file.readText(Charsets.UTF_8))
        }.getOrElse { OtaPersistedState() }
    }

    fun saveOtaPersistedState(context: Context, state: OtaPersistedState) {
        val tmpFile = File(rootDir(context), "ota_state.json.tmp")
        tmpFile.writeText(state.toJsonString(), Charsets.UTF_8)
        tmpFile.renameTo(otaStateFile(context))
    }

    /**
     * Ensures every persistent + slot container directory exists and returns a snapshot.
     */
    fun ensureInitialized(context: Context): ContainerDirectoriesSnapshot {
        val dirs = listOf(
            rootDir(context),
            rootfsDir(context),
            runtimeDir(context),
            slotsDir(context),
            slotDir(context, OtaSlot.SLOT_A),
            slotDir(context, OtaSlot.SLOT_B),
            stagingDir(context),
            dataDir(context),
            pgDataDir(context),
            modelsDir(context),
            tmpDir(context),
            logsDir(context),
            legacyBackendDir(context),
            legacyFrontendDir(context),
        )
        dirs.forEach { dir ->
            if (!dir.exists()) {
                dir.mkdirs()
            }
        }

        val otaState = loadOtaPersistedState(context)
        val activeSlot = otaState.pendingSlot ?: otaState.activeSlot
        val backend = backendDirForSlot(context, activeSlot)
        val frontend = frontendDirForSlot(context, activeSlot)
        val nativeNode = resolveNativeNodeLibrary(context)
        val runtimeCandidate = nativeNode ?: resolveRuntimeExecutable(runtimeDir(context))
        val backendCandidate = resolveBackendEntrypoint(backend)
        val frontendIndex = File(frontend, "index.html")
        val pgInitialized = File(pgDataDir(context), "PG_VERSION").isFile ||
            (pgDataDir(context).listFiles()?.isNotEmpty() == true)
        val ggufFiles = listGgufModels(modelsDir(context))

        return ContainerDirectoriesSnapshot(
            containerRootPath = rootDir(context).absolutePath,
            rootfsPath = rootfsDir(context).absolutePath,
            runtimePath = runtimeCandidate?.parent ?: runtimeDir(context).absolutePath,
            backendPath = backend.absolutePath,
            frontendPath = frontend.absolutePath,
            pgDataPath = pgDataDir(context).absolutePath,
            dataPath = dataDir(context).absolutePath,
            slotsPath = slotsDir(context).absolutePath,
            slotAPath = slotDir(context, OtaSlot.SLOT_A).absolutePath,
            slotBPath = slotDir(context, OtaSlot.SLOT_B).absolutePath,
            stagingPath = stagingDir(context).absolutePath,
            modelsPath = modelsDir(context).absolutePath,
            tmpPath = tmpDir(context).absolutePath,
            logsPath = logsDir(context).absolutePath,
            activeSlot = activeSlot,
            activeBundleVersion = otaState.pendingVersion ?: otaState.installedVersion,
            runtimeBinaryDetected = runtimeCandidate != null,
            nativeNodeLinked = nativeNode != null,
            backendEntryDetected = backendCandidate != null,
            frontendDistDetected = frontendIndex.isFile,
            pgDataInitialized = pgInitialized,
            llmModelDetected = ggufFiles.isNotEmpty(),
            runtimeBinaryName = runtimeCandidate?.name,
        )
    }

    fun listGgufModels(modelsDir: File): List<String> {
        if (!modelsDir.isDirectory) return emptyList()
        return modelsDir.listFiles()
            ?.filter { it.isFile && it.name.endsWith(".gguf", ignoreCase = true) }
            ?.map { it.name }
            ?.sorted()
            ?: emptyList()
    }

    /**
     * Resolves Layer-1 APK `libnode.so` inside read-only nativeLibraryDir (SELinux execute-safe on Android 10–15).
     */
    fun resolveNativeNodeLibrary(context: Context): File? {
        val nativeDir = context.applicationInfo.nativeLibraryDir?.let(::File) ?: return null
        val libNode = File(nativeDir, "libnode.so")
        return if (libNode.isFile) libNode else null
    }

    /**
     * Legacy helper checking `runtime/` folder binaries cleanly.
     */
    fun resolveRuntimeExecutable(runtimeDir: File): File? {
        val candidates = listOf("libnode.so", "node", "bun")
        return candidates
            .map { File(runtimeDir, it) }
            .firstOrNull { it.isFile }
    }

    /**
     * Resolves the backend JS entrypoint staged inside the active OTA slot (`backend/backend.mjs` first).
     */
    fun resolveBackendEntrypoint(backendDir: File): File? {
        val candidates = listOf(
            "backend.mjs",
            "dist/index.js",
            "index.js",
            "src/index.ts",
        )
        return candidates
            .map { File(backendDir, it) }
            .firstOrNull { it.isFile }
    }

    /**
     * Constructs an isolated environment map injected into `libnode.so` inside the `:container` service process.
     */
    fun buildContainerEnv(
        context: Context,
        config: ContainerConfig,
        activeSlot: OtaSlot = OtaSlot.SLOT_A,
        bundleVersion: String = "0.2.0",
        controlToken: String = "",
    ): Map<String, String> {
        val rootfs = rootfsDir(context)
        val tmp = tmpDir(context)
        val nativeDir = context.applicationInfo.nativeLibraryDir.orEmpty()
        val backendDir = backendDirForSlot(context, activeSlot)
        val frontendDir = frontendDirForSlot(context, activeSlot)

        return buildMap {
            put("HOME", rootfs.absolutePath)
            put("TMPDIR", tmp.absolutePath)
            put("PORT", config.backendPort.toString())
            put("HOSHINO_CONTAINER", "1")
            put("HOSHINO_DB_MODE", "pglite")
            put("HOSHINO_ROOTFS", rootfs.absolutePath)
            put("HOSHINO_DATA_DIR", dataDir(context).absolutePath)
            put("HOSHINO_PGDATA", pgDataDir(context).absolutePath)
            put("HOSHINO_FRONTEND_DIR", frontendDir.absolutePath)
            put("HOSHINO_BUNDLE_VERSION", bundleVersion)
            put("HOSHINO_OTA_SLOT", activeSlot.folderName())
            put("HOSHINO_MIN_NATIVE_VERSION", "1")
            put("LOCAL_LLM_URL", config.resolveLocalLlmBaseUrl())
            if (controlToken.isNotBlank()) {
                put("HOSHINO_CONTROL_TOKEN", controlToken)
            }
            if (nativeDir.isNotBlank()) {
                put("HOSHINO_NATIVE_LIB_DIR", nativeDir)
                put("LD_LIBRARY_PATH", nativeDir)
            }
            put("PATH", "$nativeDir:${backendDir.absolutePath}:/system/bin:/system/xbin")
        }
    }
}
