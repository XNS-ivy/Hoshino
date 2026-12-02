package com.xnsivy.hoshino.bridge

import android.content.Context
import android.webkit.JavascriptInterface
import com.xnsivy.hoshino.container.ContainerLogLevel
import com.xnsivy.hoshino.container.HoshinoContainerManager
import com.xnsivy.hoshino.container.HoshinoContainerService
import org.json.JSONObject

/**
 * Exposes native container telemetry and lifecycle hooks to the embedded Web Console
 * via `window.HoshinoAndroid`.
 */
class HoshinoWebBridge(
    private val appContext: Context
) {
    @JavascriptInterface
    fun getContainerStatusJson(): String {
        val current = HoshinoContainerManager.state.value
        return JSONObject().apply {
            put("status", current.status.name)
            put("statusMessage", current.statusMessage)
            put("backendPort", current.config.backendPort)
            put("frontendPort", current.config.frontendPort)
            put("runtimeMode", current.config.runtimeMode.name)
            put("backendReachable", current.backendReachable)
            put("attachedToExternalDaemon", current.attachedToExternalDaemon)
            put("containerRootPath", current.directories.containerRootPath)
            put("runtimeBinaryDetected", current.directories.runtimeBinaryDetected)
            put("backendEntryDetected", current.directories.backendEntryDetected)
            put("frontendDistDetected", current.directories.frontendDistDetected)
        }.toString()
    }

    @JavascriptInterface
    fun getBackendBaseUrl(): String {
        return HoshinoContainerManager.state.value.config.resolveBackendBaseUrl()
    }

    @JavascriptInterface
    fun requestStartContainer() {
        HoshinoContainerService.start(appContext)
    }

    @JavascriptInterface
    fun requestStopContainer() {
        HoshinoContainerService.stop(appContext)
    }

    @JavascriptInterface
    fun logFromWeb(level: String?, message: String?) {
        val cleanMsg = message?.take(500).orEmpty()
        if (cleanMsg.isBlank()) return
        val parsedLevel = when (level?.uppercase()) {
            "ERROR" -> ContainerLogLevel.ERROR
            "WARN" -> ContainerLogLevel.WARN
            else -> ContainerLogLevel.INFO
        }
        HoshinoContainerManager.appendLog(parsedLevel, "WebConsole", cleanMsg)
    }
}
