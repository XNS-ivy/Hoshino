package com.xnsivy.hoshino

import android.Manifest
import android.content.pm.PackageManager
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.xnsivy.hoshino.container.ContainerLogLevel
import com.xnsivy.hoshino.container.HoshinoContainerManager
import com.xnsivy.hoshino.container.OtaManager
import com.xnsivy.hoshino.container.ThemeMode
import com.xnsivy.hoshino.llm.LlamaEngine
import com.xnsivy.hoshino.llm.LocalLlmHttpServer
import com.xnsivy.hoshino.ui.HoshinoAppShell
import com.xnsivy.hoshino.ui.theme.HoshinoTheme

class MainActivity : ComponentActivity() {
    private var pendingServiceStart = false

    private val notificationPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
            if (!granted) {
                HoshinoContainerManager.appendLog(
                    ContainerLogLevel.WARN,
                    "Permissions",
                    "Notification permission denied; foreground status indicator will be hidden.",
                )
            }
            if (pendingServiceStart) {
                pendingServiceStart = false
                HoshinoContainerManager.startContainer(applicationContext)
            }
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
        )

        HoshinoContainerManager.initializeLayout(applicationContext)

        setContent {
            val state by HoshinoContainerManager.state.collectAsStateWithLifecycle()
            val isDark = state.config.themeMode == ThemeMode.DARK

            LaunchedEffect(isDark) {
                val style = if (isDark) {
                    SystemBarStyle.dark(Color.TRANSPARENT)
                } else {
                    SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT)
                }
                enableEdgeToEdge(
                    statusBarStyle = style,
                    navigationBarStyle = style,
                )
            }

            HoshinoTheme(darkTheme = isDark) {
                HoshinoAppShell(
                    onStartContainer = ::startContainerWithPermissionCheck,
                    onStopContainer = { HoshinoContainerManager.stopContainer(applicationContext) },
                    onRestartContainer = { HoshinoContainerManager.restartContainer(applicationContext) },
                    onToggleTheme = { HoshinoContainerManager.toggleThemeMode() },
                    onCheckOta = { OtaManager.checkLatestRelease(applicationContext) },
                    onStageOta = { OtaManager.stageAndRolloutLatest(applicationContext) },
                    onRollbackOta = { OtaManager.rollbackToPreviousSlot(applicationContext) },
                )
            }
        }
    }

    private fun startContainerWithPermissionCheck() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val permissionState = ContextCompat.checkSelfPermission(
                this,
                Manifest.permission.POST_NOTIFICATIONS,
            )
            if (permissionState != PackageManager.PERMISSION_GRANTED) {
                pendingServiceStart = true
                notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                return
            }
        }

        HoshinoContainerManager.startContainer(applicationContext)
    }

    override fun onDestroy() {
        if (!isChangingConfigurations) {
            LlamaEngine.unloadModelAsync("MainActivity destroyed")
            LocalLlmHttpServer.stop()
        }
        super.onDestroy()
    }
}
