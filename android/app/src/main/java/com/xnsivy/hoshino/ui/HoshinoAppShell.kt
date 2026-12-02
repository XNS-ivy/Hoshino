package com.xnsivy.hoshino.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Language
import androidx.compose.material.icons.rounded.Memory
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
import com.xnsivy.hoshino.container.HoshinoContainerManager
import com.xnsivy.hoshino.ui.components.HoshinoStatusPill
import com.xnsivy.hoshino.ui.screens.ContainerLogsScreen
import com.xnsivy.hoshino.ui.screens.ContainerScreen
import com.xnsivy.hoshino.ui.screens.WebConsoleScreen
import com.xnsivy.hoshino.ui.theme.HoshinoColors

private enum class HoshinoTab(
    val label: String,
    val icon: ImageVector,
) {
    CONTAINER("Container", Icons.Rounded.Memory),
    CONSOLE("Web Console", Icons.Rounded.Language),
    LOGS("Logs", Icons.Rounded.Terminal),
}

@Composable
fun HoshinoAppShell(
    onStartContainer: () -> Unit,
    onStopContainer: () -> Unit,
    onRestartContainer: () -> Unit,
) {
    val containerState by HoshinoContainerManager.state.collectAsStateWithLifecycle()
    var activeTab by rememberSaveable { mutableStateOf(HoshinoTab.CONTAINER) }

    val errorCount = containerState.logs.count { it.level == ContainerLogLevel.ERROR }

    Scaffold(
        containerColor = HoshinoColors.BgMain,
        contentWindowInsets = WindowInsets.safeDrawing,
        topBar = {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(HoshinoColors.BgCard)
                    .border(width = 1.dp, color = HoshinoColors.BorderSubtle)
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
                                    HoshinoColors.PrimaryCyan,
                                    HoshinoColors.PrimaryBlue,
                                    HoshinoColors.AccentPurple,
                                ),
                            ),
                            fontSize = 18.sp,
                            fontWeight = FontWeight.ExtraBold,
                            letterSpacing = 1.2.sp,
                        ),
                    )
                    Text(
                        text = "Android Self-Hosted Container",
                        style = MaterialTheme.typography.labelSmall,
                        color = HoshinoColors.TextMuted,
                    )
                }

                HoshinoStatusPill(status = containerState.status)
            }
        },
        bottomBar = {
            NavigationBar(
                containerColor = HoshinoColors.BgCard,
                contentColor = HoshinoColors.TextMain,
                tonalElevation = 0.dp,
            ) {
                HoshinoTab.entries.forEach { tab ->
                    val selected = activeTab == tab
                    NavigationBarItem(
                        selected = selected,
                        onClick = { activeTab = tab },
                        icon = {
                            if (tab == HoshinoTab.LOGS && errorCount > 0) {
                                BadgedBox(
                                    badge = {
                                        Badge(
                                            containerColor = HoshinoColors.StatusRed,
                                            contentColor = HoshinoColors.TextMain,
                                        ) {
                                            Text(text = errorCount.coerceAtMost(99).toString())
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
                            selectedIconColor = HoshinoColors.PrimaryCyan,
                            selectedTextColor = HoshinoColors.PrimaryCyan,
                            indicatorColor = HoshinoColors.PrimaryCyan.copy(alpha = 0.14f),
                            unselectedIconColor = HoshinoColors.TextMuted,
                            unselectedTextColor = HoshinoColors.TextMuted,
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
                .background(HoshinoColors.BgMain),
        ) {
            when (activeTab) {
                HoshinoTab.CONTAINER -> ContainerScreen(
                    state = containerState,
                    onStartContainer = onStartContainer,
                    onStopContainer = onStopContainer,
                    onRestartContainer = onRestartContainer,
                    onOpenConsole = { activeTab = HoshinoTab.CONSOLE },
                )

                HoshinoTab.CONSOLE -> WebConsoleScreen(
                    state = containerState,
                    onOpenContainerTab = { activeTab = HoshinoTab.CONTAINER },
                )

                HoshinoTab.LOGS -> ContainerLogsScreen(
                    logs = containerState.logs,
                )
            }
        }
    }
}
