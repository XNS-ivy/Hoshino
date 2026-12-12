package com.xnsivy.hoshino.container

/**
 * Shared Android `Messenger` IPC message codes and Bundle keys crossing UI <-> `:container` processes.
 */
object ContainerIpcContract {
    const val MSG_REGISTER_CLIENT = 1
    const val MSG_UNREGISTER_CLIENT = 2

    // UI -> :container events (also pushed via Intent startService actions)
    const val MSG_CONTAINER_STATUS = 10
    const val MSG_CONTAINER_LOG = 11

    const val KEY_STATUS = "status"
    const val KEY_MESSAGE = "message"
    const val KEY_PID = "pid"
    const val KEY_NODE_ACTIVE = "node_active"
    const val KEY_LOG_LEVEL = "log_level"
    const val KEY_LOG_SOURCE = "log_source"
    const val KEY_LOG_MESSAGE = "log_message"

    const val EXTRA_BACKEND_PORT = "extra_backend_port"
    const val EXTRA_LOCAL_LLM_PORT = "extra_local_llm_port"
    const val EXTRA_RUNTIME_MODE = "extra_runtime_mode"
    const val EXTRA_REMOTE_URL = "extra_remote_url"
    const val EXTRA_WAKE_LOCK = "extra_wake_lock"
    const val EXTRA_ACTIVE_SLOT = "extra_active_slot"
    const val EXTRA_BUNDLE_VERSION = "extra_bundle_version"
    const val EXTRA_CONTROL_TOKEN = "extra_control_token"
}
