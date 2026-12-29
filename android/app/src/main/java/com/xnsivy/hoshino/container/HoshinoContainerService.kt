package com.xnsivy.hoshino.container

import android.app.Notification
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.Message
import android.os.Messenger
import android.os.PowerManager
import android.os.Process
import androidx.core.app.NotificationCompat
import com.xnsivy.hoshino.MainActivity
import com.xnsivy.hoshino.R
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.CopyOnWriteArraySet
import kotlin.concurrent.thread

/**
 * Isolated Android `:container` ForegroundService (`dataSync`) supervising `libnode.so` execution,
 * keeping PGlite + Baileys WebSockets alive in the background without sharing V8 process state with UI.
 */
class HoshinoContainerService : Service() {
    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val clients = CopyOnWriteArraySet<Messenger>()
    private var wakeLock: PowerManager.WakeLock? = null
    private var stopJob: Job? = null

    @Volatile
    private var lastBackendPort: Int = ContainerConfig.DEFAULT_BACKEND_PORT

    @Volatile
    private var lastControlToken: String = ""

    @Volatile
    private var runtimeModeName: String = ContainerRuntimeMode.LOCAL_CONTAINER.name

    @Volatile
    private var remoteUrl: String = ContainerConfig.DEFAULT_REMOTE_URL

    @Volatile
    private var runningSlotName: String? = null

    @Volatile
    private var runningBundleVersion: String? = null

    private val incomingHandler = object : Handler(Looper.getMainLooper()) {
        override fun handleMessage(msg: Message) {
            when (msg.what) {
                ContainerIpcContract.MSG_REGISTER_CLIENT -> {
                    msg.replyTo?.let { reply ->
                        clients.add(reply)
                        notifyStatus(
                            status = if (NodeContainerJni.hasNodeStartedInProcess()) {
                                ContainerStatus.RUNNING
                            } else {
                                ContainerStatus.STOPPED
                            },
                            message = if (NodeContainerJni.hasNodeStartedInProcess()) {
                                "Isolated :container Node runtime active"
                            } else {
                                "Isolated :container service ready"
                            },
                            nodeActive = NodeContainerJni.hasNodeStartedInProcess(),
                        )
                    }
                }

                ContainerIpcContract.MSG_UNREGISTER_CLIENT -> {
                    msg.replyTo?.let { clients.remove(it) }
                }

                else -> super.handleMessage(msg)
            }
        }
    }

    private val serviceMessenger = Messenger(incomingHandler)

    override fun onBind(intent: Intent?): IBinder = serviceMessenger.binder

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_STOP -> {
                stopJob?.cancel()
                stopJob = serviceScope.launch {
                    requestGracefulNodeShutdown(lastBackendPort, lastControlToken)
                    releaseWakeLock()
                    notifyStatus(
                        status = ContainerStatus.STOPPED,
                        message = "Container stopped gracefully",
                        nodeActive = false,
                    )
                    val shouldKillProcess = NodeContainerJni.hasNodeStartedInProcess()
                    stopForeground(STOP_FOREGROUND_REMOVE)
                    stopSelf()
                    if (shouldKillProcess) {
                        kotlinx.coroutines.delay(100)
                        Process.killProcess(Process.myPid())
                    }
                }
                return START_NOT_STICKY
            }

            ACTION_START, null -> {
                stopJob?.cancel()
                stopJob = null
                val extras = intent?.extras
                lastBackendPort = extras?.getInt(
                    ContainerIpcContract.EXTRA_BACKEND_PORT,
                    ContainerConfig.DEFAULT_BACKEND_PORT,
                ) ?: ContainerConfig.DEFAULT_BACKEND_PORT
                val localLlmPort = extras?.getInt(
                    ContainerIpcContract.EXTRA_LOCAL_LLM_PORT,
                    ContainerConfig.DEFAULT_LOCAL_LLM_PORT,
                ) ?: ContainerConfig.DEFAULT_LOCAL_LLM_PORT
                runtimeModeName = extras?.getString(
                    ContainerIpcContract.EXTRA_RUNTIME_MODE,
                    ContainerRuntimeMode.LOCAL_CONTAINER.name,
                ) ?: ContainerRuntimeMode.LOCAL_CONTAINER.name
                remoteUrl = extras?.getString(
                    ContainerIpcContract.EXTRA_REMOTE_URL,
                    ContainerConfig.DEFAULT_REMOTE_URL,
                ) ?: ContainerConfig.DEFAULT_REMOTE_URL
                val shouldWakeLock = extras?.getBoolean(ContainerIpcContract.EXTRA_WAKE_LOCK, true) ?: true
                val persisted = if (intent == null) {
                    ContainerFilesystemLayout.loadOtaPersistedState(applicationContext)
                } else {
                    null
                }
                if (intent == null && persisted?.pendingSlot != null) {
                    // Avoid blind crash-respawn loops during an active OTA watchdog probe
                    stopSelf()
                    return START_NOT_STICKY
                }
                val defaultSlot = persisted?.activeSlot ?: OtaSlot.SLOT_A
                val defaultVersion = persisted?.installedVersion ?: "0.2.0"
                val activeSlot = runCatching {
                    OtaSlot.valueOf(
                        extras?.getString(ContainerIpcContract.EXTRA_ACTIVE_SLOT, defaultSlot.name)
                            ?: defaultSlot.name,
                    )
                }.getOrDefault(defaultSlot)
                val bundleVersion = extras?.getString(
                    ContainerIpcContract.EXTRA_BUNDLE_VERSION,
                    defaultVersion,
                ) ?: defaultVersion
                lastControlToken = extras?.getString(ContainerIpcContract.EXTRA_CONTROL_TOKEN).orEmpty()

                promoteToForeground()
                if (shouldWakeLock) acquireWakeLock() else releaseWakeLock()

                startIsolatedRuntime(
                    backendPort = lastBackendPort,
                    localLlmPort = localLlmPort,
                    runtimeModeName = runtimeModeName,
                    activeSlot = activeSlot,
                    bundleVersion = bundleVersion,
                    controlToken = lastControlToken,
                )
                return START_STICKY
            }
        }
        return START_NOT_STICKY
    }

    private fun startIsolatedRuntime(
        backendPort: Int,
        localLlmPort: Int,
        runtimeModeName: String,
        activeSlot: OtaSlot,
        bundleVersion: String,
        controlToken: String,
    ) {
        if (runtimeModeName == ContainerRuntimeMode.REMOTE_HOST.name) {
            notifyStatus(
                status = ContainerStatus.RUNNING,
                message = "Remote host foreground monitor active ($remoteUrl)",
                nodeActive = false,
            )
            pushLog(ContainerLogLevel.INFO, "ContainerIPC", "Remote host supervisor running for $remoteUrl")
            return
        }

        if (NodeContainerJni.hasNodeStartedInProcess()) {
            val requestedSlot = activeSlot.folderName()
            val slotMatches = runningSlotName == null || runningSlotName == requestedSlot
            val versionMatches = runningBundleVersion == null || runningBundleVersion == bundleVersion
            if (slotMatches && versionMatches) {
                notifyStatus(
                    status = ContainerStatus.RUNNING,
                    message = "Embedded libnode.so active (${runningSlotName ?: requestedSlot} v${runningBundleVersion ?: bundleVersion})",
                    nodeActive = true,
                )
            } else {
                val mismatchMsg =
                    "Stale :container isolate still active (${runningSlotName ?: "unknown"} v${runningBundleVersion ?: "unknown"}, requested $requestedSlot v$bundleVersion)"
                pushLog(ContainerLogLevel.WARN, "ContainerIPC", mismatchMsg)
                notifyStatus(
                    status = ContainerStatus.ERROR,
                    message = mismatchMsg,
                    nodeActive = true,
                )
            }
            return
        }

        ContainerFilesystemLayout.ensureInitialized(applicationContext)
        val libNodeFile = ContainerFilesystemLayout.resolveNativeNodeLibrary(applicationContext)
        val entryFile = ContainerFilesystemLayout.resolveBackendEntrypoint(
            ContainerFilesystemLayout.backendDirForSlot(applicationContext, activeSlot),
        )

        if (libNodeFile == null || entryFile == null || !NodeContainerJni.isBridgeLoaded()) {
            val detail = buildString {
                append("Loopback monitor mode on 127.0.0.1:$backendPort (")
                if (libNodeFile == null) append("no libnode.so in nativeLibraryDir; ")
                if (!NodeContainerJni.isBridgeLoaded()) append("JNI bridge unavailable; ")
                if (entryFile == null) append("missing ${activeSlot.folderName()}/backend/backend.mjs; ")
                append("ready for companion daemon or OTA staging)")
            }
            pushLog(ContainerLogLevel.WARN, "ContainerIPC", detail)
            notifyStatus(
                status = ContainerStatus.INITIALIZING,
                message = detail,
                nodeActive = false,
            )
            return
        }

        val config = ContainerConfig(
            runtimeMode = ContainerRuntimeMode.LOCAL_CONTAINER,
            backendPort = backendPort,
            localLlmPort = localLlmPort,
        )
        val envMap = ContainerFilesystemLayout.buildContainerEnv(
            context = applicationContext,
            config = config,
            activeSlot = activeSlot,
            bundleVersion = bundleVersion,
            controlToken = controlToken,
        )

        notifyStatus(
            status = ContainerStatus.INITIALIZING,
            message = "Booting libnode.so in ${activeSlot.folderName()} (v$bundleVersion)...",
            nodeActive = true,
        )
        pushLog(
            ContainerLogLevel.INFO,
            "NodeJNI",
            "Starting ${entryFile.absolutePath} via ${libNodeFile.name} on port $backendPort (${activeSlot.folderName()})",
        )

        NodeContainerJni.setLogSink { isError, line ->
            pushLog(
                if (isError) ContainerLogLevel.ERROR else ContainerLogLevel.STDOUT,
                "libnode",
                line,
            )
        }

        runningSlotName = activeSlot.folderName()
        runningBundleVersion = bundleVersion

        thread(name = "hoshino-node-v8", isDaemon = false) {
            val code = runCatching {
                NodeContainerJni.startNodeBlocking(libNodeFile, entryFile, envMap)
            }.getOrElse { err ->
                pushLog(ContainerLogLevel.ERROR, "NodeJNI", "libnode.so fault: ${err.message}")
                -99
            }
            runningSlotName = null
            runningBundleVersion = null
            pushLog(
                if (code == 0) ContainerLogLevel.INFO else ContainerLogLevel.ERROR,
                "NodeJNI",
                "Node runtime exited with code $code",
            )
            notifyStatus(
                status = if (code == 0) ContainerStatus.STOPPED else ContainerStatus.ERROR,
                message = if (code == 0) "Node container exited cleanly" else "Node runtime crashed (exit $code)",
                nodeActive = false,
            )
        }
    }

    private fun requestGracefulNodeShutdown(port: Int, controlToken: String) {
        if (!NodeContainerJni.hasNodeStartedInProcess() || controlToken.isBlank()) return
        runCatching {
            val conn = (URL("http://127.0.0.1:$port/api/system/shutdown").openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = 1000
                readTimeout = 3000
                setRequestProperty("x-hoshino-control-token", controlToken)
            }
            conn.responseCode
            conn.disconnect()
        }
    }

    private fun notifyStatus(status: ContainerStatus, message: String, nodeActive: Boolean) {
        val bundle = Bundle().apply {
            putString(ContainerIpcContract.KEY_STATUS, status.name)
            putString(ContainerIpcContract.KEY_MESSAGE, message)
            putLong(ContainerIpcContract.KEY_PID, Process.myPid().toLong())
            putBoolean(ContainerIpcContract.KEY_NODE_ACTIVE, nodeActive)
        }
        broadcastIpc(ContainerIpcContract.MSG_CONTAINER_STATUS, bundle)
    }

    private fun pushLog(level: ContainerLogLevel, source: String, message: String) {
        val bundle = Bundle().apply {
            putString(ContainerIpcContract.KEY_LOG_LEVEL, level.name)
            putString(ContainerIpcContract.KEY_LOG_SOURCE, source)
            putString(ContainerIpcContract.KEY_LOG_MESSAGE, message)
        }
        broadcastIpc(ContainerIpcContract.MSG_CONTAINER_LOG, bundle)
    }

    private fun broadcastIpc(what: Int, payload: Bundle) {
        clients.forEach { client ->
            runCatching {
                val msg = Message.obtain(null, what).apply {
                    data = payload
                }
                client.send(msg)
            }.onFailure {
                clients.remove(client)
            }
        }
    }

    override fun onDestroy() {
        releaseWakeLock()
        serviceScope.cancel()
        super.onDestroy()
    }

    private fun promoteToForeground() {
        val notification = buildNotification()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(
                NOTIFICATION_ID,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC,
            )
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }
    }

    private fun buildNotification(): Notification {
        val openAppIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val openPendingIntent = PendingIntent.getActivity(
            this,
            0,
            openAppIntent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )

        val stopIntent = Intent(this, HoshinoContainerService::class.java).apply {
            action = ACTION_STOP
        }
        val stopPendingIntent = PendingIntent.getService(
            this,
            1,
            stopIntent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )

        val contentText = if (runtimeModeName == ContainerRuntimeMode.LOCAL_CONTAINER.name) {
            "Isolated runtime active on 127.0.0.1:$lastBackendPort"
        } else {
            "Bridged to $remoteUrl"
        }

        return NotificationCompat.Builder(
            this,
            getString(R.string.container_notification_channel_id),
        )
            .setContentTitle("Hoshino Container Active")
            .setContentText(contentText)
            .setSmallIcon(R.drawable.ic_stat_hoshino)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setContentIntent(openPendingIntent)
            .addAction(0, "Stop", stopPendingIntent)
            .build()
    }

    private fun acquireWakeLock() {
        if (wakeLock?.isHeld == true) return
        val pm = getSystemService(Context.POWER_SERVICE) as? PowerManager ?: return
        wakeLock = pm.newWakeLock(
            PowerManager.PARTIAL_WAKE_LOCK,
            "Hoshino:ContainerWakeLock",
        ).apply {
            setReferenceCounted(false)
            acquire(WAKELOCK_TIMEOUT_MS)
        }
    }

    private fun releaseWakeLock() {
        runCatching {
            if (wakeLock?.isHeld == true) {
                wakeLock?.release()
            }
        }
        wakeLock = null
    }

    companion object {
        const val ACTION_START = "com.xnsivy.hoshino.action.START_CONTAINER"
        const val ACTION_STOP = "com.xnsivy.hoshino.action.STOP_CONTAINER"
        private const val NOTIFICATION_ID = 3040
        private const val WAKELOCK_TIMEOUT_MS = 12 * 60 * 60 * 1000L

        fun start(
            context: Context,
            config: ContainerConfig = ContainerConfig(),
            activeSlot: OtaSlot = OtaSlot.SLOT_A,
            bundleVersion: String = "0.2.0",
            controlToken: String = "",
        ) {
            val intent = Intent(context, HoshinoContainerService::class.java).apply {
                action = ACTION_START
                putExtra(ContainerIpcContract.EXTRA_BACKEND_PORT, config.backendPort)
                putExtra(ContainerIpcContract.EXTRA_LOCAL_LLM_PORT, config.localLlmPort)
                putExtra(ContainerIpcContract.EXTRA_RUNTIME_MODE, config.runtimeMode.name)
                putExtra(ContainerIpcContract.EXTRA_REMOTE_URL, config.remoteFrontendUrl)
                putExtra(ContainerIpcContract.EXTRA_WAKE_LOCK, config.acquireWakeLock)
                putExtra(ContainerIpcContract.EXTRA_ACTIVE_SLOT, activeSlot.name)
                putExtra(ContainerIpcContract.EXTRA_BUNDLE_VERSION, bundleVersion)
                putExtra(ContainerIpcContract.EXTRA_CONTROL_TOKEN, controlToken)
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(intent)
            } else {
                context.startService(intent)
            }
        }

        fun stop(context: Context) {
            val intent = Intent(context, HoshinoContainerService::class.java).apply {
                action = ACTION_STOP
            }
            context.startService(intent)
        }
    }
}
