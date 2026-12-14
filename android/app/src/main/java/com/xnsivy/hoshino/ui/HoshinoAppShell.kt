package com.xnsivy.hoshino.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Language
import androidx.compose.material.icons.rounded.Memory
import androidx.compose.material.icons.rounded.SystemUpdateAlt
import androidx.compose.material.icons.rounded.Terminal
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.xnsivy.hoshino.container.ContainerLogLevel
import com.xnsivy.hoshino.container.ContainerRuntimeMode
import com.xnsivy.hoshino.container.HoshinoContainerManager
import com.xnsivy.hoshino.container.OtaPhase
import com.xnsivy.hoshino.container.ThemeMode
import com.xnsivy.hoshino.ui.components.HoshinoBlueprintBackground
import com.xnsivy.hoshino.ui.components.HoshinoStatusPill
import com.xnsivy.hoshino.ui.components.HoshinoThemeToggleButton
import com.xnsivy.hoshino.ui.screens.ContainerLogsScreen
import com.xnsivy.hoshino.ui.screens.ContainerScreen
import com.xnsivy.hoshino.ui.screens.OtaAndAiScreen
import com.xnsivy.hoshino.ui.screens.OtaRolloutSheet
import com.xnsivy.hoshino.ui.screens.WebConsoleScreen
import com.xnsivy.hoshino.ui.theme.LocalHoshinoPalette

private enum class HoshinoTab(
    val label: String,
    val icon: ImageVector,
) {
    RUNTIME("Runtime", Icons.Rounded.Memory),
    CONSOLE("Console", Icons.Rounded.Language),
    LOGS("Logs", Icons.Rounded.Terminal),
    OTA_AI("OTA & AI", Icons.Rounded.SystemUpdateAlt),
}

@Composable
fun HoshinoAppShell(
    onStartContainer: () -> Unit,
    onStopContainer: () -> Unit,
    onRestartContainer: () -> Unit,
    onToggleTheme: () -> Unit,
    onCheckOta: () -> Unit,
    onStageOta: () -> Unit,
    onRollbackOta: () -> Unit,
) {
    val containerState by HoshinoContainerManager.state.collectAsStateWithLifecycle()
    val palette = LocalHoshinoPalette.current
    var activeTab by rememberSaveable { mutableStateOf(HoshinoTab.RUNTIME) }
    var showRolloutSheet by rememberSaveable { mutableStateOf(false) }

    val errorCount = containerState.logs.count { it.level == ContainerLogLevel.ERROR }
    val otaRolloutActive = containerState.ota.phase in setOf(
        OtaPhase.DOWNLOADING,
        OtaPhase.VERIFYING,
        OtaPhase.EXTRACTING,
        OtaPhase.SWAPPING,
        OtaPhase.PROBING,
        OtaPhase.APK_UPGRADE_REQUIRED,
    )

    Scaffold(
        containerColor = palette.bgMain,
        contentWindowInsets = WindowInsets.safeDrawing,
        topBar = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(palette.bgCard)
                    .windowInsetsPadding(
                        WindowInsets.safeDrawing.only(
                            WindowInsetsSides.Top + WindowInsetsSides.Horizontal,
                        ),
                    ),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(
                            text = "HOSHINO",
                            style = TextStyle(
                                brush = Brush.linearGradient(
                                    colors = listOf(
                                        palette.primaryPink,
                                        palette.primaryRose,
                                        palette.accentLavender,
                                    ),
                                ),
                                fontSize = 18.sp,
                                fontWeight = FontWeight.ExtraBold,
                                letterSpacing = 1.4.sp,
                            ),
                        )
                        val modeTag = if (containerState.config.runtimeMode == ContainerRuntimeMode.LOCAL_CONTAINER) {
                            "${containerState.ota.activeSlot.folderName().uppercase()} · v${containerState.ota.installedVersion}"
                        } else {
                            "REMOTE BRIDGE"
                        }
                        Text(
                            text = modeTag,
                            style = MaterialTheme.typography.labelSmall,
                            color = palette.textMuted,
                        )
                    }

                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        HoshinoThemeToggleButton(
                            isDark = containerState.config.themeMode == ThemeMode.DARK,
                            onToggle = onToggleTheme,
                        )
                        HoshinoStatusPill(status = containerState.status)
                    }
                }
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(1.dp)
                        .background(palette.borderSubtle),
                )
            }
        },
        bottomBar = {
            NavigationBar(
                containerColor = palette.bgCard,
                contentColor = palette.textMain,
                tonalElevation = 0.dp,
            ) {
                HoshinoTab.entries.forEach { tab ->
                    val selected = activeTab == tab
                    NavigationBarItem(
                        selected = selected,
                        onClick = { activeTab = tab },
                        icon = {
                            val showErrorBadge = tab == HoshinoTab.LOGS && errorCount > 0
                            val showOtaBadge = tab == HoshinoTab.OTA_AI && containerState.ota.updateAvailable
                            if (showErrorBadge || showOtaBadge) {
                                BadgedBox(
                                    badge = {
                                        Badge(
                                            containerColor = if (showErrorBadge) palette.statusRed else palette.primaryPink,
                                            contentColor = palette.onAccent,
                                        ) {
                                            Text(
                                                text = if (showErrorBadge) {
                                                    errorCount.coerceAtMost(99).toString()
                                                } else {
                                                    "NEW"
                                                },
                                            )
                                        }
                                    },
                                ) {
                                    Icon(
                                        imageVector = tab.icon,
                                        contentDescription = tab.label,
                                        modifier = Modifier.size(22.dp),
                                    )
                                }
                            } else {
                                Icon(
                                    imageVector = tab.icon,
                                    contentDescription = tab.label,
                                    modifier = Modifier.size(22.dp),
                                )
                            }
                        },
                        label = {
                            Text(
                                text = tab.label,
                                style = MaterialTheme.typography.labelSmall,
                            )
                        },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = palette.primaryPink,
                            selectedTextColor = palette.primaryPink,
                            indicatorColor = palette.primaryPink.copy(alpha = 0.14f),
                            unselectedIconColor = palette.textMuted,
                            unselectedTextColor = palette.textMuted,
                        ),
                    )
                }
            }
        },
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .consumeWindowInsets(innerPadding)
                .imePadding()
                .background(palette.bgMain),
        ) {
            HoshinoBlueprintBackground()

            when (activeTab) {
                HoshinoTab.RUNTIME -> ContainerScreen(
                    state = containerState,
                    onStartContainer = onStartContainer,
                    onStopContainer = onStopContainer,
                    onRestartContainer = onRestartContainer,
                    onOpenConsole = { activeTab = HoshinoTab.CONSOLE },
                )

                HoshinoTab.CONSOLE -> WebConsoleScreen(
                    state = containerState,
                    onOpenContainerTab = { activeTab = HoshinoTab.RUNTIME },
                )

                HoshinoTab.LOGS -> ContainerLogsScreen(
                    state = containerState,
                    onSwitchPort = { nextPort ->
                        HoshinoContainerManager.updateConfig { it.copy(backendPort = nextPort) }
                        onRestartContainer()
                    },
                    onRollbackSlot = onRollbackOta,
                    onRestartContainer = onRestartContainer,
                    onOpenOtaHub = { activeTab = HoshinoTab.OTA_AI },
                )

                HoshinoTab.OTA_AI -> OtaAndAiScreen(
                    state = containerState,
                    onCheckOta = onCheckOta,
                    onStageOta = {
                        showRolloutSheet = true
                        onStageOta()
                    },
                    onOpenRolloutSheet = { showRolloutSheet = true },
                    onRollbackOta = onRollbackOta,
                )
            }

            if (showRolloutSheet || otaRolloutActive) {
                OtaRolloutSheet(
                    ota = containerState.ota,
                    onDismiss = { showRolloutSheet = false },
                    onRollback = onRollbackOta,
                )
            }
        }
    }
}
