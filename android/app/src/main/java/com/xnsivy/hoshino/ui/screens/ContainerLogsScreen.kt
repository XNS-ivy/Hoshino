package com.xnsivy.hoshino.ui.screens

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.RectangleShape
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.xnsivy.hoshino.container.ContainerLogLevel
import com.xnsivy.hoshino.container.ContainerState
import com.xnsivy.hoshino.container.HoshinoContainerManager
import com.xnsivy.hoshino.llm.LlamaEngine
import com.xnsivy.hoshino.llm.OfflineLogTriageAnalyzer
import com.xnsivy.hoshino.llm.OfflineTriageReport
import com.xnsivy.hoshino.llm.TriageRemediationAction
import com.xnsivy.hoshino.ui.components.HoshinoEyebrowTag
import com.xnsivy.hoshino.ui.components.HoshinoGradientButton
import com.xnsivy.hoshino.ui.components.HoshinoSecondaryButton
import com.xnsivy.hoshino.ui.components.HoshinoSharpCard
import com.xnsivy.hoshino.ui.components.hoshinoParallelogramShape
import com.xnsivy.hoshino.ui.theme.HoshinoMonoTypography
import com.xnsivy.hoshino.ui.theme.LocalHoshinoPalette
import kotlinx.coroutines.launch

@Composable
fun ContainerLogsScreen(
    state: ContainerState,
    onSwitchPort: (Int) -> Unit,
    onRollbackSlot: () -> Unit,
    onRestartContainer: () -> Unit,
    onOpenOtaHub: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val palette = LocalHoshinoPalette.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val logs = state.logs
    var selectedFilter by remember { mutableStateOf<ContainerLogLevel?>(null) }
    var showTriageSheet by remember { mutableStateOf(false) }
    var triageAnalyzing by remember { mutableStateOf(false) }
    var triageReport by remember { mutableStateOf<OfflineTriageReport?>(null) }

    val filteredLogs = remember(logs, selectedFilter) {
        if (selectedFilter == null) logs else logs.filter { it.level == selectedFilter }
    }
    val listState = rememberLazyListState()

    fun runOfflineTriage() {
        showTriageSheet = true
        triageAnalyzing = true
        triageReport = OfflineLogTriageAnalyzer.classifyDeterministic(state)
        scope.launch {
            triageReport = OfflineLogTriageAnalyzer.analyze(context, state, preferLocalLlm = true)
            triageAnalyzing = false
        }
    }

    LaunchedEffect(filteredLogs.size) {
        if (filteredLogs.isNotEmpty()) {
            listState.animateScrollToItem(filteredLogs.lastIndex)
        }
    }

    Box(modifier = modifier.fillMaxSize()) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            // SEC-AND-04: Logs Header + Slanted Filter Bar + Diagnose AI CTA
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    HoshinoEyebrowTag("SEC-AND-04 // CONTAINER LOGS")
                    Text(
                        text = "${filteredLogs.size} Log Entries",
                        style = MaterialTheme.typography.titleMedium,
                        color = palette.textMain,
                    )
                }

                HoshinoGradientButton(
                    onClick = { runOfflineTriage() },
                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.AutoAwesome,
                        contentDescription = null,
                        modifier = Modifier.size(15.dp),
                    )
                    Text(
                        text = "Diagnose AI",
                        style = MaterialTheme.typography.labelLarge,
                    )
                }
            }

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                LogFilterChip(
                    label = "ALL (${logs.size})",
                    selected = selectedFilter == null,
                    accentColor = palette.primaryPink,
                    onClick = { selectedFilter = null },
                )
                ContainerLogLevel.entries.forEach { level ->
                    val count = logs.count { it.level == level }
                    LogFilterChip(
                        label = "${level.name} ($count)",
                        selected = selectedFilter == level,
                        accentColor = colorForLevel(level),
                        onClick = { selectedFilter = level },
                    )
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                HoshinoSecondaryButton(
                    onClick = {
                        val text = filteredLogs.joinToString("\n") {
                            "[${it.timestamp}] [${it.level.name}] [${it.source}] ${it.message}"
                        }
                        val cm = context.getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager
                        cm?.setPrimaryClip(ClipData.newPlainText("Hoshino Container Logs", text))
                        Toast.makeText(context, "Copied ${filteredLogs.size} lines", Toast.LENGTH_SHORT).show()
                    },
                    enabled = filteredLogs.isNotEmpty(),
                    accentColor = palette.primaryPink,
                    modifier = Modifier.weight(1f),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.ContentCopy,
                        contentDescription = null,
                        modifier = Modifier.size(16.dp),
                    )
                    Text("Copy", style = MaterialTheme.typography.labelLarge)
                }

                HoshinoSecondaryButton(
                    onClick = { HoshinoContainerManager.clearLogs() },
                    enabled = logs.isNotEmpty(),
                    accentColor = palette.statusRed,
                    modifier = Modifier.weight(1f),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.DeleteOutline,
                        contentDescription = null,
                        modifier = Modifier.size(16.dp),
                    )
                    Text("Clear", style = MaterialTheme.typography.labelLarge)
                }
            }

            HoshinoSharpCard(modifier = Modifier.weight(1f)) {
                if (filteredLogs.isEmpty()) {
                    Box(
                        modifier = Modifier.fillMaxSize(),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            text = "No runtime logs captured yet.",
                            style = HoshinoMonoTypography,
                            color = palette.textDim,
                        )
                    }
                } else {
                    LazyColumn(
                        state = listState,
                        modifier = Modifier.fillMaxSize(),
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        items(filteredLogs, key = { it.id }) { entry ->
                            val accent = colorForLevel(entry.level)
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .background(palette.surfaceInset, RectangleShape)
                                    .border(1.dp, palette.borderSubtle, RectangleShape)
                                    .padding(horizontal = 10.dp, vertical = 7.dp),
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                Text(
                                    text = entry.timestamp,
                                    style = HoshinoMonoTypography,
                                    color = palette.textDim,
                                )
                                Text(
                                    text = entry.level.name.padEnd(6),
                                    style = HoshinoMonoTypography.copy(fontWeight = FontWeight.Bold),
                                    color = accent,
                                )
                                Text(
                                    text = "[${entry.source}] ${entry.message}",
                                    style = HoshinoMonoTypography,
                                    color = palette.textMain,
                                    modifier = Modifier.weight(1f),
                                )
                            }
                        }
                    }
                }
            }
        }

        if (showTriageSheet) {
            LocalLogTriageSheet(
                state = state,
                report = triageReport,
                analyzing = triageAnalyzing,
                onReRunAnalysis = { runOfflineTriage() },
                onExecuteAction = { action ->
                    showTriageSheet = false
                    when (action) {
                        TriageRemediationAction.SWITCH_PORT -> onSwitchPort(state.config.backendPort + 2)
                        TriageRemediationAction.FORCE_CLEAN_RESTART -> onRestartContainer()
                        TriageRemediationAction.ROLLBACK_SLOT -> onRollbackSlot()
                        TriageRemediationAction.UNLOAD_LLM_AND_RESTART -> {
                            LlamaEngine.unloadModelAsync("Offline log triage recovery")
                            onRestartContainer()
                        }
                        TriageRemediationAction.OPEN_OTA_HUB -> onOpenOtaHub()
                    }
                },
                onDismiss = { showTriageSheet = false },
            )
        }
    }
}

@Composable
private fun LogFilterChip(
    label: String,
    selected: Boolean,
    accentColor: androidx.compose.ui.graphics.Color,
    onClick: () -> Unit,
) {
    val palette = LocalHoshinoPalette.current
    val shape = hoshinoParallelogramShape(7.dp)
    Box(
        modifier = Modifier
            .clip(shape)
            .background(if (selected) accentColor.copy(alpha = 0.16f) else palette.surfaceInset, shape)
            .border(1.dp, if (selected) accentColor else palette.borderSubtle, shape)
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 6.dp),
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
            color = if (selected) accentColor else palette.textMuted,
        )
    }
}

@Composable
private fun colorForLevel(level: ContainerLogLevel): androidx.compose.ui.graphics.Color {
    val palette = LocalHoshinoPalette.current
    return when (level) {
        ContainerLogLevel.INFO -> palette.primaryPink
        ContainerLogLevel.STDOUT -> palette.statusGreen
        ContainerLogLevel.WARN -> palette.statusAmber
        ContainerLogLevel.ERROR -> palette.statusRed
    }
}
