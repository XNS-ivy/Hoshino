package com.xnsivy.hoshino.container

/**
 * UI theme mode mirrored cleanly with WebUI's `hoshino.theme` Dark/Light token palette.
 */
enum class ThemeMode {
    DARK,
    LIGHT
}

/**
 * Dual A/B slot identifier for atomic Layer-2 OTA updates.
 */
enum class OtaSlot {
    SLOT_A,
    SLOT_B;

    fun other(): OtaSlot = if (this == SLOT_A) SLOT_B else SLOT_A

    fun folderName(): String = if (this == SLOT_A) "slot_a" else "slot_b"
}

/**
 * Lifecycle stage for Layer-2 OTA check, download, verification, swap, and health rollback.
 */
enum class OtaPhase {
    IDLE,
    CHECKING,
    DOWNLOADING,
    VERIFYING,
    EXTRACTING,
    SWAPPING,
    PROBING,
    ROLLED_BACK,
    APK_UPGRADE_REQUIRED,
    ERROR
}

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
    val message: String,
)

/**
 * Live state tracking GitHub Releases Layer-2 OTA staging, SHA-256 verification, and Slot A/B rollout.
 */
data class OtaState(
    val activeSlot: OtaSlot = OtaSlot.SLOT_A,
    val pendingSlot: OtaSlot? = null,
    val previousSlot: OtaSlot? = null,
    val installedVersion: String = "0.1.0",
    val installedSha256: String = "",
    val latestManifest: SlotManifest? = null,
    val phase: OtaPhase = OtaPhase.IDLE,
    val stepIndex: Int = 0,
    val progressPercent: Int = 0,
    val statusMessage: String = "Up to date",
    val updateAvailable: Boolean = false,
    val requiresApkUpgrade: Boolean = false,
)

/**
 * Live state for the local privacy-first LLM server (loopback `127.0.0.1:8081`).
 */
data class LocalLlmUiState(
    val available: Boolean = false,
    val endpoint: String = "http://127.0.0.1:8081",
    val activeModelName: String = "Qwen2.5-0.5B-Instruct (Q4_K_M)",
    val detectedModels: List<String> = emptyList(),
    val ramUsageMb: Int = 0,
    val chatSummaryEnabled: Boolean = true,
    val crashTriageEnabled: Boolean = true,
    val offlineLogTriageEnabled: Boolean = true,
)

/**
 * Snapshot describing staged sandbox directories, atomic OTA slots, and runtime/LLM payload presence.
 */
data class ContainerDirectoriesSnapshot(
    val containerRootPath: String = "",
    val rootfsPath: String = "",
    val runtimePath: String = "",
    val backendPath: String = "",
    val frontendPath: String = "",
    val pgDataPath: String = "",
    val dataPath: String = "",
    val slotsPath: String = "",
    val slotAPath: String = "",
    val slotBPath: String = "",
    val stagingPath: String = "",
    val modelsPath: String = "",
    val tmpPath: String = "",
    val logsPath: String = "",
    val activeSlot: OtaSlot = OtaSlot.SLOT_A,
    val activeBundleVersion: String = "0.1.0",
    val runtimeBinaryDetected: Boolean = false,
    val nativeNodeLinked: Boolean = false,
    val backendEntryDetected: Boolean = false,
    val frontendDistDetected: Boolean = false,
    val pgDataInitialized: Boolean = false,
    val llmModelDetected: Boolean = false,
    val runtimeBinaryName: String? = null,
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
    val dbConnected: Boolean = false,
    val attachedToExternalDaemon: Boolean = false,
    val isolatedProcessActive: Boolean = false,
    val config: ContainerConfig = ContainerConfig(),
    val ota: OtaState = OtaState(),
    val localLlm: LocalLlmUiState = LocalLlmUiState(),
    val directories: ContainerDirectoriesSnapshot = ContainerDirectoriesSnapshot(),
    val logs: List<ContainerLogEntry> = emptyList(),
)
