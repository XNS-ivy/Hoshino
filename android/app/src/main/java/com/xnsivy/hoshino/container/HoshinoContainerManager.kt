package com.xnsivy.hoshino.container

import android.app.ActivityManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.ServiceConnection
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.Message
import android.os.Messenger
import android.os.Process
import com.xnsivy.hoshino.llm.LlamaJniBridge
import com.xnsivy.hoshino.llm.LocalLlmHttpServer
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID
import java.util.concurrent.atomic.AtomicLong

/**
 * UI-process supervisor binding cleanly to the isolated `:container` service via `Messenger` IPC,
 * tracking live `/api/system/version` health telemetry, OTA state, and bounded runtime logs.
 */
object HoshinoContainerManager {
    private const val MAX_LOG_ENTRIES = 250
    private const val HEALTH_POLL_INTERVAL_MS = 2500L

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val lifecycleMutex = Mutex()
    private val logIdSeq = AtomicLong(0L)
    private val timeFormatter = SimpleDateFormat("HH:mm:ss", Locale.US)

    private val _state = MutableStateFlow(ContainerState())
    val state: StateFlow<ContainerState> = _state.asStateFlow()

    private var healthMonitorJob: Job? = null

    @Volatile
    private var serviceMessenger: Messenger? = null

    @Volatile
    private var serviceBound = false

    @Volatile
    private var activeControlToken: String = UUID.randomUUID().toString()

    private val uiIncomingHandler = object : Handler(Looper.getMainLooper()) {
        override fun handleMessage(msg: Message) {
            val data = msg.data
            when (msg.what) {
                ContainerIpcContract.MSG_CONTAINER_STATUS -> {
                    val parsedStatus = runCatching {
                        ContainerStatus.valueOf(
                            data.getString(ContainerIpcContract.KEY_STATUS, ContainerStatus.STOPPED.name),
                        )
                    }.getOrDefault(ContainerStatus.STOPPED)
                    val message = data.getString(ContainerIpcContract.KEY_MESSAGE).orEmpty()
                    val pid = data.getLong(ContainerIpcContract.KEY_PID, -1L).takeIf { it > 0 }
                    val nodeActive = data.getBoolean(ContainerIpcContract.KEY_NODE_ACTIVE, false)

                    _state.update { current ->
                        current.copy(
                            status = if (parsedStatus == ContainerStatus.INITIALIZING && current.backendReachable) {
                                ContainerStatus.RUNNING
                            } else {
                                parsedStatus
                            },
                            statusMessage = if (message.isNotBlank()) message else current.statusMessage,
                            activePid = pid ?: current.activePid,
                            isolatedProcessActive = nodeActive,
                            startedAtEpochMs = if (parsedStatus == ContainerStatus.RUNNING && current.startedAtEpochMs == null) {
                                System.currentTimeMillis()
                            } else if (parsedStatus == ContainerStatus.STOPPED) {
                                null
                            } else {
                                current.startedAtEpochMs
                            },
                        )
                    }
                }

                ContainerIpcContract.MSG_CONTAINER_LOG -> {
                    val level = runCatching {
                        ContainerLogLevel.valueOf(
                            data.getString(ContainerIpcContract.KEY_LOG_LEVEL, ContainerLogLevel.INFO.name),
                        )
                    }.getOrDefault(ContainerLogLevel.INFO)
                    val source = data.getString(ContainerIpcContract.KEY_LOG_SOURCE, "Container")
                    val logMessage = data.getString(ContainerIpcContract.KEY_LOG_MESSAGE).orEmpty()
                    if (logMessage.isNotBlank()) {
                        appendLog(level, source, logMessage)
                    }
                }

                else -> super.handleMessage(msg)
            }
        }
    }

    private val uiMessenger = Messenger(uiIncomingHandler)

    private val serviceConnection = object : ServiceConnection {
        override fun onServiceConnected(name: ComponentName?, service: IBinder?) {
            val remote = Messenger(service)
            serviceMessenger = remote
            runCatching {
                val registerMsg = Message.obtain(null, ContainerIpcContract.MSG_REGISTER_CLIENT).apply {
                    replyTo = uiMessenger
                }
                remote.send(registerMsg)
            }
        }

        override fun onServiceDisconnected(name: ComponentName?) {
            serviceMessenger = null
            _state.update {
                it.copy(
                    isolatedProcessActive = false,
                )
            }
        }
    }

    /**
     * Initializes sandbox folders, persisted OTA slot pointer, and model discovery without booting Node.
     */
    fun initializeLayout(context: Context) {
        val appContext = context.applicationContext
        val snapshot = ContainerFilesystemLayout.ensureInitialized(appContext)
        val otaPersisted = ContainerFilesystemLayout.loadOtaPersistedState(appContext)
        val effectiveSlot = otaPersisted.pendingSlot ?: otaPersisted.activeSlot
        val ggufModels = ContainerFilesystemLayout.listGgufModels(
            ContainerFilesystemLayout.modelsDir(appContext),
        )

        _state.update { current ->
            current.copy(
                directories = snapshot,
                ota = current.ota.copy(
                    activeSlot = otaPersisted.activeSlot,
                    pendingSlot = otaPersisted.pendingSlot,
                    previousSlot = otaPersisted.previousSlot,
                    installedVersion = otaPersisted.installedVersion,
                    installedSha256 = otaPersisted.installedSha256,
                ),
                localLlm = current.localLlm.copy(
                    available = LocalLlmHttpServer.isRunning(),
                    endpoint = current.config.resolveLocalLlmBaseUrl(),
                    detectedModels = ggufModels,
                    activeModelName = ggufModels.firstOrNull() ?: current.localLlm.activeModelName,
                    ramUsageMb = LlamaJniBridge.getEstimatedRamMb(),
                ),
            )
        }
        if (ggufModels.isNotEmpty() && !LocalLlmHttpServer.isRunning()) {
            LocalLlmHttpServer.start(appContext, _state.value.config.localLlmPort)
        }
        appendLog(
            ContainerLogLevel.INFO,
            "Sandbox",
            "Initialized container root=${snapshot.containerRootPath} slot=${effectiveSlot.folderName()} v${otaPersisted.installedVersion}",
        )
    }

    fun updateConfig(transform: (ContainerConfig) -> ContainerConfig) {
        _state.update { current ->
            val updated = transform(current.config)
            current.copy(
                config = updated,
                localLlm = current.localLlm.copy(endpoint = updated.resolveLocalLlmBaseUrl()),
            )
        }
    }

    fun toggleThemeMode() {
        updateConfig { cfg ->
            cfg.copy(
                themeMode = if (cfg.themeMode == ThemeMode.DARK) ThemeMode.LIGHT else ThemeMode.DARK,
            )
        }
    }

    fun setThemeMode(mode: ThemeMode) {
        updateConfig { it.copy(themeMode = mode) }
    }

    fun updateOtaState(transform: (OtaState) -> OtaState) {
        _state.update { current ->
            current.copy(ota = transform(current.ota))
        }
    }

    fun updateLocalLlmPrefs(transform: (LocalLlmUiState) -> LocalLlmUiState) {
        _state.update { current ->
            current.copy(localLlm = transform(current.localLlm))
        }
    }

    /**
     * Launches the isolated `:container` service and starts HTTP health monitoring.
     */
    fun startContainer(
        context: Context,
        slotOverride: OtaSlot? = null,
        versionOverride: String? = null,
        skipWarmupPoll: Boolean = false,
    ) {
        val appContext = context.applicationContext
        scope.launch {
            startContainerInternal(
                appContext = appContext,
                slotOverride = slotOverride,
                versionOverride = versionOverride,
                skipWarmupPoll = skipWarmupPoll,
            )
        }
    }

    private suspend fun startContainerInternal(
        appContext: Context,
        slotOverride: OtaSlot? = null,
        versionOverride: String? = null,
        skipWarmupPoll: Boolean = false,
    ) {
        lifecycleMutex.withLock {
            if (_state.value.status == ContainerStatus.INITIALIZING && slotOverride == null) {
                return@withLock
            }

            val snapshot = ContainerFilesystemLayout.ensureInitialized(appContext)
            val persisted = ContainerFilesystemLayout.loadOtaPersistedState(appContext)
            val targetSlot = slotOverride ?: persisted.pendingSlot ?: persisted.activeSlot
            val targetVersion = versionOverride ?: persisted.pendingVersion ?: persisted.installedVersion
            val config = _state.value.config
            activeControlToken = UUID.randomUUID().toString()

            _state.update {
                it.copy(
                    status = ContainerStatus.INITIALIZING,
                    statusMessage = "Booting ${config.runtimeMode.name} (${targetSlot.folderName()})...",
                    directories = snapshot,
                )
            }

            bindServiceIfNeeded(appContext)
            HoshinoContainerService.start(
                context = appContext,
                config = config,
                activeSlot = targetSlot,
                bundleVersion = targetVersion,
                controlToken = activeControlToken,
            )

            if (skipWarmupPoll) {
                startHealthMonitorLoop(appContext)
                return@withLock
            }

            val probeUrl = config.resolveBackendBaseUrl()
            // Brief warmup window waiting for loopback/isolated server bind
            var healthy = false
            for (attempt in 1..10) {
                delay(if (attempt == 1) 450L else 600L)
                if (pollAndApplySystemVersion(appContext, probeUrl)) {
                    healthy = true
                    break
                }
            }

            if (healthy) {
                _state.update { current ->
                    current.copy(
                        status = ContainerStatus.RUNNING,
                        statusMessage = if (config.runtimeMode == ContainerRuntimeMode.REMOTE_HOST) {
                            "Connected to remote Hoshino host ($probeUrl)"
                        } else {
                            "Running (${targetSlot.folderName()} v$targetVersion on :${config.backendPort})"
                        },
                        startedAtEpochMs = current.startedAtEpochMs ?: System.currentTimeMillis(),
                        backendReachable = true,
                    )
                }
            } else {
                val missingDetail = buildString {
                    append("Waiting for backend on $probeUrl. ")
                    if (config.runtimeMode == ContainerRuntimeMode.LOCAL_CONTAINER) {
                        if (!snapshot.runtimeBinaryDetected) append("Missing libnode.so in APK jniLibs. ")
                        if (!snapshot.backendEntryDetected) append("Missing ${targetSlot.folderName()}/backend/backend.mjs.")
                    }
                }.trim()
                _state.update {
                    it.copy(
                        status = if (snapshot.runtimeBinaryDetected && snapshot.backendEntryDetected) {
                            ContainerStatus.INITIALIZING
                        } else {
                            ContainerStatus.ERROR
                        },
                        statusMessage = missingDetail,
                        backendReachable = false,
                    )
                }
            }

            startHealthMonitorLoop(appContext)
        }
    }

    /**
     * Stops the `:container` service gracefully (flushing PGlite WAL) and tears down health probes.
     */
    fun stopContainer(context: Context? = null) {
        scope.launch {
            lifecycleMutex.withLock {
                stopInternal(context?.applicationContext)
            }
        }
    }

    /**
     * Cleanly terminates the isolated `:container` OS process before starting a fresh V8 isolate.
     */
    fun restartContainer(
        context: Context,
        slotOverride: OtaSlot? = null,
        versionOverride: String? = null,
    ) {
        val appContext = context.applicationContext
        scope.launch {
            awaitStopAndRestartContainer(appContext, slotOverride, versionOverride)
        }
    }

    /**
     * Suspends until the old `:container` process exits cleanly (force-killing stale PIDs past 6.5s),
     * then dispatches a fresh runtime boot for the requested slot.
     */
    suspend fun awaitStopAndRestartContainer(
        context: Context,
        slotOverride: OtaSlot? = null,
        versionOverride: String? = null,
        skipWarmupPoll: Boolean = false,
    ) {
        val appContext = context.applicationContext
        lifecycleMutex.withLock {
            stopInternal(appContext)
            // Backend graceful forceExitTimer is 5s; wait longer before escalating to Process.killProcess
            val exited = waitForContainerProcessExit(appContext, timeoutMs = 6_500L)
            if (!exited) {
                val stalePid = getContainerProcessPid(appContext)
                if (stalePid != null) {
                    appendLog(
                        ContainerLogLevel.WARN,
                        "Supervisor",
                        "Graceful :container exit exceeded 6.5s; force-killing stale PID $stalePid before booting ${slotOverride?.folderName() ?: "active slot"}.",
                    )
                    runCatching { Process.killProcess(stalePid) }
                    waitForContainerProcessExit(appContext, timeoutMs = 2_000L)
                }
            }
        }
        startContainerInternal(
            appContext = appContext,
            slotOverride = slotOverride,
            versionOverride = versionOverride,
            skipWarmupPoll = skipWarmupPoll,
        )
    }

    private fun getContainerProcessPid(context: Context): Int? {
        val targetProc = "${context.packageName}:container"
        val am = context.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager
        return am?.runningAppProcesses?.firstOrNull { it.processName == targetProc }?.pid
    }

    private fun isContainerProcessRunning(context: Context): Boolean {
        return getContainerProcessPid(context) != null
    }

    private suspend fun waitForContainerProcessExit(context: Context, timeoutMs: Long): Boolean {
        val deadline = System.currentTimeMillis() + timeoutMs
        while (System.currentTimeMillis() < deadline) {
            if (!isContainerProcessRunning(context)) {
                delay(150L)
                return true
            }
            delay(150L)
        }
        return !isContainerProcessRunning(context)
    }

    fun appendLog(level: ContainerLogLevel, source: String, message: String) {
        val stamp = synchronized(timeFormatter) {
            timeFormatter.format(Date())
        }
        val entry = ContainerLogEntry(
            id = logIdSeq.incrementAndGet(),
            timestamp = stamp,
            level = level,
            source = source,
            message = message.trimEnd(),
        )
        _state.update { current ->
            val next = (current.logs + entry).takeLast(MAX_LOG_ENTRIES)
            current.copy(logs = next)
        }
    }

    fun clearLogs() {
        _state.update { it.copy(logs = emptyList()) }
    }

    /**
     * Probes `GET <baseUrl>/api/system/version` for live bundle metadata, DB readiness, and local LLM status.
     */
    fun probeSystemVersionSync(baseUrl: String): SystemProbeResult? {
        return probeSystemVersionDetailed(baseUrl).result
    }

    /**
     * Probes `GET <baseUrl>/api/system/version` and returns HTTP status / error diagnostics on failure.
     */
    fun probeSystemVersionDetailed(
        baseUrl: String,
        connectTimeoutMs: Int = 2_000,
        readTimeoutMs: Int = 4_000,
    ): SystemProbeOutcome {
        return try {
            val url = URL("${baseUrl.trimEnd('/')}/api/system/version")
            val conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = connectTimeoutMs
                readTimeout = readTimeoutMs
            }
            try {
                val code = conn.responseCode
                if (code !in 200..299) {
                    return SystemProbeOutcome(
                        httpCode = code,
                        errorSummary = "HTTP $code",
                    )
                }
                val body = conn.inputStream.bufferedReader().use { it.readText() }
                val root = JSONObject(body)
                if (!root.optBoolean("success", false)) {
                    return SystemProbeOutcome(
                        httpCode = code,
                        errorSummary = root.optString("message", "success=false").ifBlank { "success=false" },
                    )
                }
                val data = root.optJSONObject("data")
                    ?: return SystemProbeOutcome(
                        httpCode = code,
                        errorSummary = "missing data payload",
                    )
                val llm = data.optJSONObject("localLlm")
                SystemProbeOutcome(
                    result = SystemProbeResult(
                        bundleVersion = data.optString("bundleVersion", "0.2.0"),
                        activeSlot = data.optString("activeSlot", "slot_a"),
                        dbConnected = data.optBoolean("dbConnected", false),
                        frontendBundled = data.optBoolean("frontendBundled", false),
                        localLlmAvailable = llm?.optBoolean("available", false) ?: false,
                        localLlmModel = llm?.optString("model", "").orEmpty(),
                    ),
                    httpCode = code,
                )
            } finally {
                conn.disconnect()
            }
        } catch (err: Throwable) {
            val type = err.javaClass.simpleName
            val detail = err.message?.takeIf { it.isNotBlank() }
            SystemProbeOutcome(
                errorSummary = if (detail != null) "$type: $detail" else type,
            )
        }
    }

    data class SystemProbeOutcome(
        val result: SystemProbeResult? = null,
        val httpCode: Int? = null,
        val errorSummary: String? = null,
    )

    data class SystemProbeResult(
        val bundleVersion: String,
        val activeSlot: String,
        val dbConnected: Boolean,
        val frontendBundled: Boolean,
        val localLlmAvailable: Boolean,
        val localLlmModel: String,
    )

    private fun pollAndApplySystemVersion(context: Context, baseUrl: String): Boolean {
        val sys = probeSystemVersionSync(baseUrl)
        if (sys != null) {
            val snapshot = ContainerFilesystemLayout.ensureInitialized(context)
            _state.update { current ->
                current.copy(
                    backendReachable = true,
                    dbConnected = sys.dbConnected,
                    attachedToExternalDaemon = !current.isolatedProcessActive,
                    directories = snapshot,
                    localLlm = current.localLlm.copy(
                        available = LocalLlmHttpServer.isRunning() || sys.localLlmAvailable,
                        activeModelName = if (sys.localLlmModel.isNotBlank()) {
                            sys.localLlmModel
                        } else {
                            current.localLlm.activeModelName
                        },
                        ramUsageMb = LlamaJniBridge.getEstimatedRamMb(),
                    ),
                )
            }
            return true
        }

        val fallbackOk = probeHttpHealth(baseUrl)
        if (fallbackOk) {
            _state.update { current ->
                current.copy(
                    backendReachable = true,
                    attachedToExternalDaemon = !current.isolatedProcessActive,
                )
            }
        }
        return fallbackOk
    }

    private fun bindServiceIfNeeded(context: Context) {
        if (serviceBound) return
        runCatching {
            val intent = Intent(context, HoshinoContainerService::class.java)
            serviceBound = context.bindService(intent, serviceConnection, Context.BIND_AUTO_CREATE)
        }
    }

    private fun unbindServiceSafely(context: Context?) {
        if (!serviceBound || context == null) return
        runCatching {
            serviceMessenger?.let { remote ->
                val msg = Message.obtain(null, ContainerIpcContract.MSG_UNREGISTER_CLIENT).apply {
                    replyTo = uiMessenger
                }
                remote.send(msg)
            }
            context.unbindService(serviceConnection)
        }
        serviceBound = false
        serviceMessenger = null
    }

    private fun stopInternal(context: Context?) {
        healthMonitorJob?.cancel()
        healthMonitorJob = null
        if (context != null) {
            if (isContainerProcessRunning(context)) {
                HoshinoContainerService.stop(context)
            }
            unbindServiceSafely(context)
        }
        _state.update {
            it.copy(
                status = ContainerStatus.STOPPED,
                statusMessage = "Container stopped",
                activePid = null,
                startedAtEpochMs = null,
                backendReachable = false,
                dbConnected = false,
                attachedToExternalDaemon = false,
                isolatedProcessActive = false,
            )
        }
        appendLog(ContainerLogLevel.INFO, "Supervisor", "Stopped isolated Hoshino container.")
    }

    private fun startHealthMonitorLoop(context: Context) {
        healthMonitorJob?.cancel()
        healthMonitorJob = scope.launch {
            while (isActive) {
                delay(HEALTH_POLL_INTERVAL_MS)
                val current = _state.value
                if (current.status == ContainerStatus.STOPPED) break
                // Avoid stacking concurrent HTTP probes against single-threaded PGlite during OTA cold boot
                if (current.ota.phase == OtaPhase.SWAPPING || current.ota.phase == OtaPhase.PROBING) {
                    continue
                }

                val baseUrl = current.config.resolveBackendBaseUrl()
                val reachable = pollAndApplySystemVersion(context, baseUrl)
                _state.update { stateNow ->
                    stateNow.copy(
                        status = if (reachable) ContainerStatus.RUNNING else stateNow.status,
                        backendReachable = reachable,
                        startedAtEpochMs = if (reachable) {
                            stateNow.startedAtEpochMs ?: System.currentTimeMillis()
                        } else {
                            stateNow.startedAtEpochMs
                        },
                    )
                }
            }
        }
    }

    private fun probeHttpHealth(rawUrl: String): Boolean {
        return runCatching {
            val url = URL(rawUrl)
            val connection = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 1200
                readTimeout = 1200
                instanceFollowRedirects = true
            }
            try {
                val code = connection.responseCode
                code in 200..499
            } finally {
                connection.disconnect()
            }
        }.getOrDefault(false)
    }
}
