package com.xnsivy.hoshino.container

import android.content.Context
import android.util.Log
import java.io.File

/**
 * JNI wrapper bridging `:container` service process with prebuilt Layer-1 `libnode.so` via `libhoshino_node_bridge.so`.
 */
object NodeContainerJni {
    private const val TAG = "NodeContainerJni"
    private val ANSI_REGEX = Regex("\\u001B\\[[;\\d]*[ -/]*[@-~]")

    @Volatile
    private var bridgeLoaded = false

    @Volatile
    private var nodeStartedInThisProcess = false

    @Volatile
    private var logSink: ((isError: Boolean, line: String) -> Unit)? = null

    init {
        bridgeLoaded = runCatching {
            System.loadLibrary("hoshino_node_bridge")
            true
        }.getOrElse { err ->
            Log.w(TAG, "Native node bridge library unavailable: ${err.message}")
            false
        }
    }

    fun isBridgeLoaded(): Boolean = bridgeLoaded

    fun hasNodeStartedInProcess(): Boolean = nodeStartedInThisProcess

    fun setLogSink(sink: ((isError: Boolean, line: String) -> Unit)?) {
        logSink = sink
    }

    @JvmStatic
    fun onNativeLogLine(isError: Boolean, line: String) {
        val cleaned = line.replace(ANSI_REGEX, "").trimEnd()
        if (cleaned.isNotEmpty()) {
            logSink?.invoke(isError, cleaned)
        }
    }

    fun isLibNodeAvailable(context: Context): Boolean {
        if (!bridgeLoaded) return false
        val nativeLib = ContainerFilesystemLayout.resolveNativeNodeLibrary(context) ?: return false
        return runCatching {
            nativeIsLibNodeAvailable(nativeLib.absolutePath)
        }.getOrDefault(false)
    }

    /**
     * Starts Node.js synchronously on the calling background daemon thread inside `:container`.
     * Enforces single-instance execution per OS process to uphold V8 platform guarantees.
     */
    fun startNodeBlocking(
        libNodeFile: File,
        entryScript: File,
        envMap: Map<String, String>,
    ): Int {
        if (!bridgeLoaded) return -20
        synchronized(this) {
            if (nodeStartedInThisProcess) {
                Log.w(TAG, "libnode.so already started in current :container OS process")
                return -21
            }
            nodeStartedInThisProcess = true
        }

        val keys = envMap.keys.toTypedArray()
        val vals = keys.map { envMap.getValue(it) }.toTypedArray()
        val args = arrayOf("node", entryScript.absolutePath)
        return nativeStartNode(libNodeFile.absolutePath, args, keys, vals)
    }

    private external fun nativeIsLibNodeAvailable(libNodePath: String): Boolean

    private external fun nativeStartNode(
        libNodePath: String,
        args: Array<String>,
        envKeys: Array<String>,
        envValues: Array<String>,
    ): Int
}
