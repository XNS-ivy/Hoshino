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
import androidx.core.content.ContextCompat
import com.xnsivy.hoshino.container.ContainerLogLevel
import com.xnsivy.hoshino.container.HoshinoContainerManager
import com.xnsivy.hoshino.container.HoshinoContainerService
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
                HoshinoContainerService.start(this)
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
            HoshinoTheme {
                HoshinoAppShell(
                    onStartContainer = ::startContainerWithPermissionCheck,
                    onStopContainer = { HoshinoContainerService.stop(this) },
                    onRestartContainer = {
                        HoshinoContainerManager.restartContainer(applicationContext)
                    },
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

        HoshinoContainerService.start(this)
    }
}
