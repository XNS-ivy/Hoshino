package com.xnsivy.hoshino.container

/**
 * Lifecycle state machine for the self-hosted Hoshino Android container.
 */
enum class ContainerStatus {
    STOPPED,
    INITIALIZING,
    RUNNING,
    ERROR
}

enum class ContainerLogLevel {
    INFO,
    WARN,
    ERROR,
    STDOUT
}

data class ContainerLogEntry(
    val id: Long,
    val timestamp: String,
    val level: ContainerLogLevel,
    val source: String,
    val message: String
)

/**
 * Snapshot describing staged sandbox directories and embedded runtime payload presence.
 */
data class ContainerDirectoriesSnapshot(
    val containerRootPath: String = "",
    val rootfsPath: String = "",
    val runtimePath: String = "",
    val backendPath: String = "",
    val frontendPath: String = "",
    val pgDataPath: String = "",
    val tmpPath: String = "",
    val logsPath: String = "",
    val runtimeBinaryDetected: Boolean = false,
    val backendEntryDetected: Boolean = false,
    val frontendDistDetected: Boolean = false,
    val runtimeBinaryName: String? = null
)

/**
 * Observable UI and service state emitted by [HoshinoContainerManager].
 */
data class ContainerState(
    val status: ContainerStatus = ContainerStatus.STOPPED,
    val statusMessage: String = "Container stopped",
    val activePid: Long? = null,
    val startedAtEpochMs: Long? = null,
    val backendReachable: Boolean = false,
    val attachedToExternalDaemon: Boolean = false,
    val config: ContainerConfig = ContainerConfig(),
    val directories: ContainerDirectoriesSnapshot = ContainerDirectoriesSnapshot(),
    val logs: List<ContainerLogEntry> = emptyList()
)
