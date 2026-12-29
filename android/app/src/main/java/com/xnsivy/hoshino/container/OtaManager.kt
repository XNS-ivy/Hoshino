package com.xnsivy.hoshino.container

import android.content.Context
import com.xnsivy.hoshino.BuildConfig
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL

/**
 * Coordinates Layer-2 GitHub Releases OTA checks, SHA-256 verification, atomic Slot A/B unpacking,
 * and 120-second `/api/system/version` health watchdog auto-rollback.
 */
object OtaManager {
    private const val WATCHDOG_TIMEOUT_MS = 120_000L
    private const val WATCHDOG_POLL_MS = 2_000L
    private const val WATCHDOG_READ_TIMEOUT_MS = 5_000

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private var activeOtaJob: Job? = null

    fun checkLatestRelease(context: Context) {
        val appContext = context.applicationContext
        if (activeOtaJob?.isActive == true) return

        activeOtaJob = scope.launch {
            val cfg = HoshinoContainerManager.state.value.config
            val currentOta = HoshinoContainerManager.state.value.ota

            HoshinoContainerManager.updateOtaState {
                it.copy(
                    phase = OtaPhase.CHECKING,
                    statusMessage = "Querying GitHub Releases (${cfg.githubRepoSlug})...",
                )
            }

            runCatching {
                val apiUrl = "https://api.github.com/repos/${cfg.githubRepoSlug}/releases/latest"
                val releaseJson = httpGetText(apiUrl)
                val manifestUrl = SlotManifest.extractManifestAssetUrlFromReleaseJson(releaseJson)
                    ?: error("Latest GitHub Release has no manifest.json asset")
                val manifestRaw = httpGetText(manifestUrl)
                SlotManifest.parseFromJson(manifestRaw)
            }.onSuccess { manifest ->
                val needsApk = manifest.requiresApkUpgrade(BuildConfig.VERSION_CODE)
                val hasUpdate = manifest.bundleVersion != currentOta.installedVersion
                HoshinoContainerManager.updateOtaState {
                    it.copy(
                        latestManifest = manifest,
                        phase = if (needsApk) OtaPhase.APK_UPGRADE_REQUIRED else OtaPhase.IDLE,
                        updateAvailable = hasUpdate,
                        requiresApkUpgrade = needsApk,
                        statusMessage = when {
                            needsApk -> "APK update required (minNative v${manifest.minNativeVersion}, installed v${BuildConfig.VERSION_CODE})"
                            hasUpdate -> "Update available: v${currentOta.installedVersion} -> v${manifest.bundleVersion}"
                            else -> "Running latest bundle v${currentOta.installedVersion}"
                        },
                    )
                }
                HoshinoContainerManager.appendLog(
                    ContainerLogLevel.INFO,
                    "OtaManager",
                    "Checked repo ${cfg.githubRepoSlug}: remote=v${manifest.bundleVersion}, installed=v${currentOta.installedVersion}",
                )
            }.onFailure { err ->
                HoshinoContainerManager.updateOtaState {
                    it.copy(
                        phase = OtaPhase.ERROR,
                        statusMessage = err.message ?: "Failed checking GitHub Releases",
                    )
                }
                HoshinoContainerManager.appendLog(
                    ContainerLogLevel.WARN,
                    "OtaManager",
                    "OTA check failed: ${err.message}",
                )
            }
        }
    }

    fun stageAndRolloutLatest(context: Context) {
        val appContext = context.applicationContext
        val manifest = HoshinoContainerManager.state.value.ota.latestManifest ?: return
        if (manifest.requiresApkUpgrade(BuildConfig.VERSION_CODE)) {
            HoshinoContainerManager.updateOtaState {
                it.copy(
                    phase = OtaPhase.APK_UPGRADE_REQUIRED,
                    requiresApkUpgrade = true,
                    statusMessage = "Blocked by Layer-1 gate (requires APK versionCode >= ${manifest.minNativeVersion})",
                )
            }
            return
        }
        if (activeOtaJob?.isActive == true) return

        activeOtaJob = scope.launch {
            val previousPersisted = ContainerFilesystemLayout.loadOtaPersistedState(appContext)
            val currentSlot = previousPersisted.activeSlot
            val targetSlot = currentSlot.other()
            val stagingDir = ContainerFilesystemLayout.stagingDir(appContext)
            val partFile = File(stagingDir, "bundle.tar.gz.part")
            val verifiedArchive = File(stagingDir, "bundle.tar.gz")

            try {
                // Step 1: Download archive
                HoshinoContainerManager.updateOtaState {
                    it.copy(
                        phase = OtaPhase.DOWNLOADING,
                        stepIndex = 1,
                        progressPercent = 10,
                        statusMessage = "Downloading v${manifest.bundleVersion} bundle...",
                    )
                }
                downloadFileWithProgress(manifest.archiveUrl, partFile) { pct ->
                    HoshinoContainerManager.updateOtaState {
                        it.copy(progressPercent = (10 + pct * 0.25).toInt())
                    }
                }

                // Step 2: SHA-256 verification
                HoshinoContainerManager.updateOtaState {
                    it.copy(
                        phase = OtaPhase.VERIFYING,
                        stepIndex = 2,
                        progressPercent = 40,
                        statusMessage = "Verifying SHA-256 checksum...",
                    )
                }
                val computedSha = TarGzExtractor.sha256Hex(partFile)
                require(computedSha.equals(manifest.sha256, ignoreCase = true)) {
                    partFile.delete()
                    "SHA-256 mismatch (expected ${manifest.sha256.take(12)}, got ${computedSha.take(12)})"
                }
                if (verifiedArchive.exists()) verifiedArchive.delete()
                partFile.renameTo(verifiedArchive)

                // Step 3: Extract strictly into inactive slot (pgdata/data/models stay untouched)
                HoshinoContainerManager.updateOtaState {
                    it.copy(
                        phase = OtaPhase.EXTRACTING,
                        stepIndex = 3,
                        progressPercent = 62,
                        statusMessage = "Extracting to ${targetSlot.folderName()}...",
                    )
                }
                val targetSlotDir = ContainerFilesystemLayout.slotDir(appContext, targetSlot)
                if (targetSlotDir.exists()) targetSlotDir.deleteRecursively()
                targetSlotDir.mkdirs()
                TarGzExtractor.extractTarGz(verifiedArchive, targetSlotDir)

                // Step 3 -> Preflight native runtime before attempting live slot swap
                val nativeNode = ContainerFilesystemLayout.resolveNativeNodeLibrary(appContext)
                if (nativeNode == null) {
                    val msg =
                        "Staged v${manifest.bundleVersion} in ${targetSlot.folderName()}, but native libnode.so is missing in this APK. Install full-native CI APK to boot."
                    HoshinoContainerManager.updateOtaState {
                        it.copy(
                            phase = OtaPhase.APK_UPGRADE_REQUIRED,
                            stepIndex = 3,
                            progressPercent = 100,
                            requiresApkUpgrade = true,
                            statusMessage = msg,
                        )
                    }
                    HoshinoContainerManager.appendLog(ContainerLogLevel.WARN, "OtaManager", msg)
                    return@launch
                }

                // Step 4: Tentative swap & isolated :container restart
                HoshinoContainerManager.updateOtaState {
                    it.copy(
                        phase = OtaPhase.SWAPPING,
                        stepIndex = 4,
                        progressPercent = 80,
                        pendingSlot = targetSlot,
                        previousSlot = currentSlot,
                        statusMessage = "Swapping ${currentSlot.folderName()} -> ${targetSlot.folderName()}...",
                    )
                }
                val pendingPersisted = OtaPersistedState(
                    activeSlot = currentSlot,
                    pendingSlot = targetSlot,
                    previousSlot = currentSlot,
                    installedVersion = previousPersisted.installedVersion,
                    installedSha256 = previousPersisted.installedSha256,
                    pendingVersion = manifest.bundleVersion,
                )
                ContainerFilesystemLayout.saveOtaPersistedState(appContext, pendingPersisted)
                HoshinoContainerManager.awaitStopAndRestartContainer(
                    context = appContext,
                    slotOverride = targetSlot,
                    versionOverride = manifest.bundleVersion,
                    skipWarmupPoll = true,
                )

                // Step 5: 120s health probe watchdog
                HoshinoContainerManager.updateOtaState {
                    it.copy(
                        phase = OtaPhase.PROBING,
                        stepIndex = 5,
                        progressPercent = 90,
                        statusMessage = "Probing /api/system/version (120s watchdog)...",
                    )
                }

                val baseUrl = HoshinoContainerManager.state.value.config.resolveBackendBaseUrl()
                val probeStart = System.currentTimeMillis()
                var probePassed = false
                var lastProbeSummary = "no probe response yet"

                while (System.currentTimeMillis() - probeStart < WATCHDOG_TIMEOUT_MS) {
                    delay(WATCHDOG_POLL_MS)
                    val outcome = HoshinoContainerManager.probeSystemVersionDetailed(
                        baseUrl = baseUrl,
                        connectTimeoutMs = 2_000,
                        readTimeoutMs = WATCHDOG_READ_TIMEOUT_MS,
                    )
                    val probe = outcome.result
                    val currentSummary = when {
                        probe != null && probe.dbConnected && probe.bundleVersion == manifest.bundleVersion -> {
                            probePassed = true
                            "ready (v${probe.bundleVersion} on ${probe.activeSlot}, db=ok)"
                        }
                        probe != null && probe.bundleVersion != manifest.bundleVersion -> {
                            "version mismatch (got v${probe.bundleVersion} on ${probe.activeSlot}, expected v${manifest.bundleVersion})"
                        }
                        probe != null && !probe.dbConnected -> {
                            "waiting for dbConnected=true (v${probe.bundleVersion} on ${probe.activeSlot})"
                        }
                        else -> outcome.errorSummary ?: "probe returned empty"
                    }
                    if (currentSummary != lastProbeSummary) {
                        lastProbeSummary = currentSummary
                        HoshinoContainerManager.appendLog(
                            ContainerLogLevel.INFO,
                            "OtaWatchdog",
                            "Probe ${targetSlot.folderName()} v${manifest.bundleVersion}: $currentSummary",
                        )
                    }
                    if (probePassed) {
                        break
                    }
                }

                if (probePassed) {
                    val committed = OtaPersistedState(
                        activeSlot = targetSlot,
                        pendingSlot = null,
                        previousSlot = currentSlot,
                        installedVersion = manifest.bundleVersion,
                        installedSha256 = manifest.sha256,
                        pendingVersion = null,
                    )
                    ContainerFilesystemLayout.saveOtaPersistedState(appContext, committed)
                    ContainerFilesystemLayout.ensureInitialized(appContext).also { snap ->
                        HoshinoContainerManager.appendLog(
                            ContainerLogLevel.INFO,
                            "OtaManager",
                            "Committed ${targetSlot.folderName()} v${manifest.bundleVersion} (root=${snap.containerRootPath})",
                        )
                    }
                    HoshinoContainerManager.updateOtaState {
                        it.copy(
                            activeSlot = targetSlot,
                            pendingSlot = null,
                            previousSlot = currentSlot,
                            installedVersion = manifest.bundleVersion,
                            installedSha256 = manifest.sha256,
                            phase = OtaPhase.IDLE,
                            stepIndex = 5,
                            progressPercent = 100,
                            updateAvailable = false,
                            statusMessage = "Active on ${targetSlot.folderName()} v${manifest.bundleVersion}",
                        )
                    }
                } else {
                    performRollback(
                        context = appContext,
                        rollbackTo = currentSlot,
                        failedVersion = manifest.bundleVersion,
                        previousVersion = previousPersisted.installedVersion,
                        previousSha = previousPersisted.installedSha256,
                        reason = "120s health probe timed out on ${targetSlot.folderName()} v${manifest.bundleVersion} (last: $lastProbeSummary)",
                    )
                }
            } catch (err: Throwable) {
                partFile.delete()
                HoshinoContainerManager.updateOtaState {
                    it.copy(
                        phase = OtaPhase.ERROR,
                        statusMessage = err.message ?: "OTA rollout failed",
                    )
                }
                HoshinoContainerManager.appendLog(
                    ContainerLogLevel.ERROR,
                    "OtaManager",
                    "OTA deployment aborted: ${err.message}",
                )
            }
        }
    }

    fun rollbackToPreviousSlot(context: Context) {
        val appContext = context.applicationContext
        val persisted = ContainerFilesystemLayout.loadOtaPersistedState(appContext)
        val fallbackSlot = persisted.previousSlot ?: persisted.activeSlot.other()
        if (activeOtaJob?.isActive == true) return
        activeOtaJob = scope.launch {
            performRollback(
                context = appContext,
                rollbackTo = fallbackSlot,
                failedVersion = persisted.pendingVersion ?: persisted.installedVersion,
                previousVersion = persisted.installedVersion,
                previousSha = persisted.installedSha256,
                reason = "Manual rollback requested from OTA & AI Hub",
            )
        }
    }

    private suspend fun performRollback(
        context: Context,
        rollbackTo: OtaSlot,
        failedVersion: String,
        previousVersion: String,
        previousSha: String,
        reason: String,
    ) {
        val rolledBack = OtaPersistedState(
            activeSlot = rollbackTo,
            pendingSlot = null,
            previousSlot = rollbackTo.other(),
            installedVersion = previousVersion,
            installedSha256 = previousSha,
            pendingVersion = null,
        )
        ContainerFilesystemLayout.saveOtaPersistedState(context, rolledBack)
        HoshinoContainerManager.awaitStopAndRestartContainer(
            context = context,
            slotOverride = rollbackTo,
            versionOverride = previousVersion,
        )
        HoshinoContainerManager.updateOtaState {
            it.copy(
                activeSlot = rollbackTo,
                pendingSlot = null,
                previousSlot = rollbackTo.other(),
                phase = OtaPhase.ROLLED_BACK,
                progressPercent = 100,
                statusMessage = "Rolled back v$failedVersion -> ${rollbackTo.folderName()} ($reason)",
            )
        }
        HoshinoContainerManager.appendLog(
            ContainerLogLevel.ERROR,
            "OtaWatchdog",
            "Auto-rollback triggered: $reason",
        )
    }

    private fun httpGetText(rawUrl: String): String {
        val conn = (URL(rawUrl).openConnection() as HttpURLConnection).apply {
            requestMethod = "GET"
            connectTimeout = 8_000
            readTimeout = 10_000
            setRequestProperty("Accept", "application/vnd.github+json")
            setRequestProperty("User-Agent", "Hoshino-Android-OTA")
        }
        return try {
            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else conn.errorStream
            val body = stream?.bufferedReader()?.use { it.readText() }.orEmpty()
            require(code in 200..299) { "HTTP $code from $rawUrl" }
            body
        } finally {
            conn.disconnect()
        }
    }

    private fun downloadFileWithProgress(
        rawUrl: String,
        destFile: File,
        onProgress: (Int) -> Unit,
    ) {
        destFile.parentFile?.mkdirs()
        val conn = (URL(rawUrl).openConnection() as HttpURLConnection).apply {
            requestMethod = "GET"
            connectTimeout = 12_000
            readTimeout = 30_000
            instanceFollowRedirects = true
            setRequestProperty("User-Agent", "Hoshino-Android-OTA")
        }
        try {
            val code = conn.responseCode
            require(code in 200..299) { "Archive download HTTP $code" }
            val totalBytes = conn.contentLengthLong
            var downloaded = 0L
            conn.inputStream.use { input ->
                FileOutputStream(destFile).use { output ->
                    val buf = ByteArray(16 * 1024)
                    while (true) {
                        val read = input.read(buf)
                        if (read <= 0) break
                        output.write(buf, 0, read)
                        downloaded += read
                        if (totalBytes > 0) {
                            onProgress(((downloaded * 100L) / totalBytes).toInt().coerceIn(0, 100))
                        }
                    }
                }
            }
        } finally {
            conn.disconnect()
        }
    }
}
