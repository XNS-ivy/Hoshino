package com.xnsivy.hoshino.container

/**
 * Execution mode for the Hoshino Android container shell.
 */
enum class ContainerRuntimeMode {
    /** Runs or attaches to an on-device local container bound to 127.0.0.1. */
    LOCAL_CONTAINER,

    /** Connects the Web Console shell directly to a user-specified LAN or remote server URL. */
    REMOTE_HOST
}

/**
 * Immutable configuration governing container ports, networking mode, and wake-lock behavior.
 */
data class ContainerConfig(
    val runtimeMode: ContainerRuntimeMode = ContainerRuntimeMode.LOCAL_CONTAINER,
    val backendPort: Int = DEFAULT_BACKEND_PORT,
    val frontendPort: Int = DEFAULT_FRONTEND_PORT,
    val remoteFrontendUrl: String = DEFAULT_REMOTE_URL,
    val acquireWakeLock: Boolean = true
) {
    /**
     * Resolves the backend API base URL according to [runtimeMode].
     */
    fun resolveBackendBaseUrl(): String {
        return when (runtimeMode) {
            ContainerRuntimeMode.LOCAL_CONTAINER -> "http://127.0.0.1:$backendPort"
            ContainerRuntimeMode.REMOTE_HOST -> remoteFrontendUrl.trim().trimEnd('/')
        }
    }

    /**
     * Resolves the Web Console entry URL loaded inside [com.xnsivy.hoshino.ui.screens.WebConsoleScreen].
     */
    fun resolveConsoleUrl(hasLocalFrontendBundle: Boolean): String {
        return when (runtimeMode) {
            ContainerRuntimeMode.LOCAL_CONTAINER -> {
                if (hasLocalFrontendBundle) {
                    "http://127.0.0.1:$backendPort/"
                } else {
                    "http://127.0.0.1:$frontendPort/"
                }
            }

            ContainerRuntimeMode.REMOTE_HOST -> {
                val trimmed = remoteFrontendUrl.trim()
                if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
                    trimmed
                } else {
                    "http://$trimmed"
                }
            }
        }
    }

    companion object {
        const val DEFAULT_BACKEND_PORT = 3040
        const val DEFAULT_FRONTEND_PORT = 3041
        const val DEFAULT_REMOTE_URL = "http://127.0.0.1:3041"
    }
}
