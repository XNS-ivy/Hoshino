package com.xnsivy.hoshino.container

import android.content.Context
import android.os.Build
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
import kotlinx.coroutines.withContext
import java.io.BufferedReader
import java.io.File
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.atomic.AtomicLong

/**
 * Central lifecycle supervisor for the self-hosted Hoshino Android container.
 *
 * Responsibilities:
 * 1. Provision isolated sandbox directories via [ContainerFilesystemLayout].
 * 2. Launch bundled ARM64 runtime binaries + backend entrypoint inside [ProcessBuilder] when staged.
 * 3. Detect already-running companion local daemons or configured remote endpoints via HTTP health probes.
 * 4. Stream stdout/stderr and lifecycle diagnostics into a bounded [StateFlow] ring buffer.
 */
object HoshinoContainerManager {
    private const val MAX_LOG_ENTRIES = 250
    private const val HEALTH_POLL_INTERVAL_MS = 2500L

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val lifecycleMutex = Mutex()
    private val logSequence = AtomicLong(0L)
    private val timeFormat = SimpleDateFormat("HH:mm:ss", Locale.US)

    private val _state = MutableStateFlow(ContainerState())
    val state: StateFlow<ContainerState> = _state.asStateFlow()

    @Volatile
    private var managedProcess: Process? = null

    private var healthMonitorJob: Job? = null
    private var outputReaderJob: Job? = null
    private var errorReaderJob: Job? = null

    /**
     * Initializes the container sandbox directories without starting any runtime process.
     */
    fun initializeLayout(context: Context) {
        val snapshot = ContainerFilesystemLayout.ensureInitialized(context.applicationContext)
        _state.update { current ->
            current.copy(directories = snapshot)
        }
        appendLog(
            ContainerLogLevel.INFO,
            "ContainerLayout",
            "Sandbox verified at ${snapshot.containerRootPath}"
        )
    }

    /**
     * Updates runtime configuration (mode, ports, remote host URL, or wake-lock setting).
     */
    fun updateConfig(transform: (ContainerConfig) -> ContainerConfig) {
        _state.update { current ->
            val updated = transform(current.config)
            current.copy(config = updated)
        }
    }

    /**
     * Starts the container runtime or verifies connectivity to an existing local/remote endpoint.
     */
    fun startContainer(context: Context) {
        val appContext = context.applicationContext
        scope.launch {
            lifecycleMutex.withLock {
                val currentStatus = _state.value.status
                if (currentStatus == ContainerStatus.INITIALIZING) {
                    return@withLock
                }

                val config = _state.value.config
                val snapshot = ContainerFilesystemLayout.ensureInitialized(appContext)
                _state.update {
                    it.copy(
                        status = ContainerStatus.INITIALIZING,
                        statusMessage = "Initializing sandbox environment...",
                        directories = snapshot
                    )
                }

                appendLog(
                    ContainerLogLevel.INFO,
                    "Supervisor",
                    "Booting Hoshino Container (${config.runtimeMode.name})..."
                )

                if (config.runtimeMode == ContainerRuntimeMode.REMOTE_HOST) {
                    val baseUrl = config.resolveBackendBaseUrl()
                    val healthy = probeHttpHealth(baseUrl)
                    _state.update {
                        it.copy(
                            status = if (healthy) ContainerStatus.RUNNING else ContainerStatus.ERROR,
                            statusMessage = if (healthy) {
                                "Connected to remote Hoshino host ($baseUrl)"
                            } else {
                                "Remote host unreachable at $baseUrl"
                            },
                            startedAtEpochMs = if (healthy) System.currentTimeMillis() else null,
                            backendReachable = healthy,
                            attachedToExternalDaemon = healthy
                        )
                    }
                    appendLog(
                        if (healthy) ContainerLogLevel.INFO else ContainerLogLevel.WARN,
                        "HealthProbe",
                        _state.value.statusMessage
                    )
                    if (healthy) startHealthMonitorLoop(appContext)
                    return@withLock
                }

                // Local Container Mode: check for staged ARM64 runtime + backend bundle first.
                val runtimeFile = ContainerFilesystemLayout.resolveRuntimeExecutable(
                    File(snapshot.runtimePath)
                )
                val backendFile = ContainerFilesystemLayout.resolveBackendEntrypoint(
                    File(snapshot.backendPath)
                )

                if (runtimeFile != null && backendFile != null) {
                    launchBundledProcess(appContext, runtimeFile, backendFile, config)
                    startHealthMonitorLoop(appContext)
                    return@withLock
                }

                // Companion fallback: detect whether a local daemon (e.g., local Termux/dev forward) is already active.
                val localUrl = "http://127.0.0.1:${config.backendPort}"
                val companionAlive = probeHttpHealth(localUrl)
                if (companionAlive) {
                    _state.update {
                        it.copy(
                            status = ContainerStatus.RUNNING,
                            statusMessage = "Attached to local backend on 127.0.0.1:${config.backendPort}",
                            startedAtEpochMs = System.currentTimeMillis(),
                            backendReachable = true,
                            attachedToExternalDaemon = true
                        )
                    }
                    appendLog(
                        ContainerLogLevel.INFO,
                        "HealthProbe",
                        "Local Hoshino daemon detected on port ${config.backendPort}."
                    )
                    startHealthMonitorLoop(appContext)
                } else {
                    val missingSummary = buildString {
                        append("Sandbox ready, runtime payload not bundled yet. ")
                        if (runtimeFile == null) append("Missing binary in runtime/ (bun or node). ")
                        if (backendFile == null) append("Missing entrypoint in backend/ (dist/index.js).")
                    }.trim()

                    _state.update {
                        it.copy(
                            status = ContainerStatus.ERROR,
                            statusMessage = missingSummary,
                            activePid = null,
                            startedAtEpochMs = null,
                            backendReachable = false,
                            attachedToExternalDaemon = false
                        )
                    }
                    appendLog(ContainerLogLevel.WARN, "Supervisor", missingSummary)
                }
            }
        }
    }

    /**
     * Stops the managed child process, health monitor, and updates state to [ContainerStatus.STOPPED].
     */
    fun stopContainer() {
        scope.launch {
            lifecycleMutex.withLock {
                stopInternal()
            }
        }
    }

    /**
     * Restarts the container cleanly by stopping active processes before re-initializing.
     */
    fun restartContainer(context: Context) {
        val appContext = context.applicationContext
        scope.launch {
            lifecycleMutex.withLock {
                stopInternal()
            }
            startContainer(appContext)
        }
    }

    fun appendLog(level: ContainerLogLevel, source: String, message: String) {
        val entry = ContainerLogEntry(
            id = logSequence.incrementAndGet(),
            timestamp = timeFormat.format(Date()),
            level = level,
            source = source,
            message = message
        )
        _state.update { current ->
            val updated = (current.logs + entry).takeLast(MAX_LOG_ENTRIES)
            current.copy(logs = updated)
        }
    }

    fun clearLogs() {
        _state.update { it.copy(logs = emptyList()) }
    }

    private fun launchBundledProcess(
        context: Context,
        runtimeFile: File,
        backendFile: File,
        config: ContainerConfig
    ) {
        try {
            stopChildProcessLocked()

            if (!runtimeFile.canExecute()) {
                runtimeFile.setExecutable(true, true)
            }

            val envMap = ContainerFilesystemLayout.buildContainerEnv(context, config)
            val pb = ProcessBuilder(
                runtimeFile.absolutePath,
                backendFile.absolutePath
            ).apply {
                directory(ContainerFilesystemLayout.backendDir(context))
                environment().putAll(envMap)
            }

            appendLog(
                ContainerLogLevel.INFO,
                "ProcessRunner",
                "Spawning ${runtimeFile.name} ${backendFile.name} on PORT=${config.backendPort}"
            )

            val process = pb.start()
            managedProcess = process

            val pid = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                runCatching { process.pid() }.getOrNull()
            } else {
                null
            }

            _state.update {
                it.copy(
                    status = ContainerStatus.RUNNING,
                    statusMessage = "Container runtime running (${runtimeFile.name})",
                    activePid = pid,
                    startedAtEpochMs = System.currentTimeMillis(),
                    attachedToExternalDaemon = false
                )
            }

            outputReaderJob = scope.launch {
                streamProcessOutput(process.inputStream, ContainerLogLevel.STDOUT, runtimeFile.name)
            }
            errorReaderJob = scope.launch {
                streamProcessOutput(process.errorStream, ContainerLogLevel.ERROR, "${runtimeFile.name}:err")
            }

            scope.launch {
                val exitCode = process.waitFor()
                if (managedProcess === process) {
                    appendLog(
                        if (exitCode == 0) ContainerLogLevel.INFO else ContainerLogLevel.ERROR,
                        "ProcessRunner",
                        "Container process exited with code $exitCode"
                    )
                    managedProcess = null
                    _state.update {
                        it.copy(
                            status = if (exitCode == 0) ContainerStatus.STOPPED else ContainerStatus.ERROR,
                            statusMessage = "Container exited with code $exitCode",
                            activePid = null,
                            backendReachable = false
                        )
                    }
                }
            }
        } catch (t: Throwable) {
            appendLog(
                ContainerLogLevel.ERROR,
                "ProcessRunner",
                "Failed to spawn runtime binary: ${t.message ?: t::class.java.simpleName}"
            )
            _state.update {
                it.copy(
                    status = ContainerStatus.ERROR,
                    statusMessage = "Failed to start runtime: ${t.message ?: "Unknown error"}",
                    activePid = null,
                    backendReachable = false
                )
            }
        }
    }

    private fun startHealthMonitorLoop(context: Context) {
        healthMonitorJob?.cancel()
        healthMonitorJob = scope.launch {
            while (isActive && _state.value.status == ContainerStatus.RUNNING) {
                val config = _state.value.config
                val probeUrl = when (config.runtimeMode) {
                    ContainerRuntimeMode.LOCAL_CONTAINER -> "http://127.0.0.1:${config.backendPort}/"
                    ContainerRuntimeMode.REMOTE_HOST -> config.resolveBackendBaseUrl()
                }
                val ok = probeHttpHealth(probeUrl)
                val snapshot = ContainerFilesystemLayout.ensureInitialized(context)
                _state.update { current ->
                    current.copy(
                        backendReachable = ok,
                        directories = snapshot
                    )
                }
                delay(HEALTH_POLL_INTERVAL_MS)
            }
        }
    }

    private fun stopInternal() {
        healthMonitorJob?.cancel()
        healthMonitorJob = null
        stopChildProcessLocked()
        _state.update {
            it.copy(
                status = ContainerStatus.STOPPED,
                statusMessage = "Container stopped",
                activePid = null,
                startedAtEpochMs = null,
                backendReachable = false,
                attachedToExternalDaemon = false
            )
        }
        appendLog(ContainerLogLevel.INFO, "Supervisor", "Container stopped.")
    }

    private fun stopChildProcessLocked() {
        outputReaderJob?.cancel()
        errorReaderJob?.cancel()
        outputReaderJob = null
        errorReaderJob = null

        val proc = managedProcess ?: return
        managedProcess = null
        runCatching {
            proc.destroy()
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && proc.isAlive) {
                proc.destroyForcibly()
            }
        }
    }

    private suspend fun streamProcessOutput(
        stream: java.io.InputStream,
        level: ContainerLogLevel,
        source: String
    ) {
        withContext(Dispatchers.IO) {
            runCatching {
                BufferedReader(InputStreamReader(stream)).use { reader ->
                    var line = reader.readLine()
                    while (line != null) {
                        appendLog(level, source, line)
                        line = reader.readLine()
                    }
                }
            }
        }
    }

    private suspend fun probeHttpHealth(rawUrl: String): Boolean {
        return withContext(Dispatchers.IO) {
            runCatching {
                val url = URL(rawUrl)
                val conn = (url.openConnection() as HttpURLConnection).apply {
                    requestMethod = "GET"
                    connectTimeout = 1500
                    readTimeout = 1500
                    instanceFollowRedirects = true
                }
                val code = conn.responseCode
                conn.disconnect()
                code in 200..499
            }.getOrDefault(false)
        }
    }
}
