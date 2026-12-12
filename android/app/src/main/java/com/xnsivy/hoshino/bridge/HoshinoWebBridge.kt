package com.xnsivy.hoshino.bridge

import android.content.Context
import android.webkit.JavascriptInterface
import com.xnsivy.hoshino.BuildConfig
import com.xnsivy.hoshino.container.ContainerLogLevel
import com.xnsivy.hoshino.container.HoshinoContainerManager
import com.xnsivy.hoshino.container.OtaManager
import com.xnsivy.hoshino.container.ThemeMode
import com.xnsivy.hoshino.llm.LlamaJniBridge
import org.json.JSONObject

/**
 * Exposes native container, OTA Slot A/B, theme, and local LLM telemetry & lifecycle hooks
 * to the embedded Web Console via `window.HoshinoAndroid`.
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
            put("localLlmPort", current.config.localLlmPort)
            put("runtimeMode", current.config.runtimeMode.name)
            put("backendReachable", current.backendReachable)
            put("dbConnected", current.dbConnected)
            put("attachedToExternalDaemon", current.attachedToExternalDaemon)
            put("isolatedProcessActive", current.isolatedProcessActive)
            put("containerRootPath", current.directories.containerRootPath)
            put("runtimeBinaryDetected", current.directories.runtimeBinaryDetected)
            put("nativeNodeLinked", current.directories.nativeNodeLinked)
            put("backendEntryDetected", current.directories.backendEntryDetected)
            put("frontendDistDetected", current.directories.frontendDistDetected)
            put("activeSlot", current.ota.activeSlot.folderName())
            put("bundleVersion", current.ota.installedVersion)
            put("nativeVersionCode", BuildConfig.VERSION_CODE)
        }.toString()
    }

    @JavascriptInterface
    fun getOtaStatusJson(): String {
        val ota = HoshinoContainerManager.state.value.ota
        return JSONObject().apply {
            put("activeSlot", ota.activeSlot.folderName())
            put("pendingSlot", ota.pendingSlot?.folderName() ?: JSONObject.NULL)
            put("previousSlot", ota.previousSlot?.folderName() ?: JSONObject.NULL)
            put("installedVersion", ota.installedVersion)
            put("phase", ota.phase.name)
            put("updateAvailable", ota.updateAvailable)
            put("requiresApkUpgrade", ota.requiresApkUpgrade)
            put("statusMessage", ota.statusMessage)
            put("latestBundleVersion", ota.latestManifest?.bundleVersion ?: JSONObject.NULL)
        }.toString()
    }

    @JavascriptInterface
    fun getLocalLlmStatusJson(): String {
        val llm = HoshinoContainerManager.state.value.localLlm
        return JSONObject().apply {
            put("available", llm.available)
            put("nativeLlamaCompiled", LlamaJniBridge.isCompiledWithLlama())
            put("endpoint", llm.endpoint)
            put("activeModelName", llm.activeModelName)
            put("ramUsageMb", llm.ramUsageMb)
            put("chatSummaryEnabled", llm.chatSummaryEnabled)
            put("crashTriageEnabled", llm.crashTriageEnabled)
            put("offlineLogTriageEnabled", llm.offlineLogTriageEnabled)
        }.toString()
    }

    @JavascriptInterface
    fun getBackendBaseUrl(): String {
        return HoshinoContainerManager.state.value.config.resolveBackendBaseUrl()
    }

    @JavascriptInterface
    fun getThemeMode(): String {
        return HoshinoContainerManager.state.value.config.themeMode.name.lowercase()
    }

    @JavascriptInterface
    fun setThemeMode(mode: String?) {
        val next = when (mode?.trim()?.lowercase()) {
            "light" -> ThemeMode.LIGHT
            "dark" -> ThemeMode.DARK
            else -> return
        }
        HoshinoContainerManager.setThemeMode(next)
    }

    @JavascriptInterface
    fun requestStartContainer() {
        HoshinoContainerManager.startContainer(appContext)
    }

    @JavascriptInterface
    fun requestStopContainer() {
        HoshinoContainerManager.stopContainer(appContext)
    }

    @JavascriptInterface
    fun requestOtaCheck() {
        OtaManager.checkLatestRelease(appContext)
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
