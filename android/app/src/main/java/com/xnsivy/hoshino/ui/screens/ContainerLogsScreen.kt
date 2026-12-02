package com.xnsivy.hoshino.ui.screens

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.DeleteSweep
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.xnsivy.hoshino.container.ContainerLogEntry
import com.xnsivy.hoshino.container.ContainerLogLevel
import com.xnsivy.hoshino.container.HoshinoContainerManager
import com.xnsivy.hoshino.ui.theme.HoshinoColors
import com.xnsivy.hoshino.ui.theme.HoshinoMonoTypography

@Composable
fun ContainerLogsScreen(
    logs: List<ContainerLogEntry>,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    var selectedFilter by remember { mutableStateOf<ContainerLogLevel?>(null) }
    val filteredLogs = remember(logs, selectedFilter) {
        if (selectedFilter == null) logs else logs.filter { it.level == selectedFilter }
    }
    val listState = rememberLazyListState()

    LaunchedEffect(filteredLogs.size) {
        if (filteredLogs.isNotEmpty()) {
            listState.animateScrollToItem(filteredLogs.lastIndex)
        }
    }

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(HoshinoColors.BgMain),
    ) {
        // Filter & Utility Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(HoshinoColors.BgCard)
                .border(1.dp, HoshinoColors.BorderSubtle)
                .padding(horizontal = 12.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Row(
                modifier = Modifier
                    .weight(1f)
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                FilterChipItem(
                    label = "ALL (${logs.size})",
                    selected = selectedFilter == null,
                    accent = HoshinoColors.PrimaryCyan,
                    onClick = { selectedFilter = null },
                )
                ContainerLogLevel.entries.forEach { level ->
                    FilterChipItem(
                        label = level.name,
                        selected = selectedFilter == level,
                        accent = levelColor(level),
                        onClick = {
                            selectedFilter = if (selectedFilter == level) null else level
                        },
                    )
                }
            }

            IconButton(
                onClick = {
                    val serialized = filteredLogs.joinToString("\n") { entry ->
                        "[${entry.timestamp}] [${entry.level.name}] [${entry.source}] ${entry.message}"
                    }
                    val clipboard =
                        context.getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager
                    clipboard?.setPrimaryClip(ClipData.newPlainText("Hoshino Logs", serialized))
                },
            ) {
                Icon(
                    imageVector = Icons.Rounded.ContentCopy,
                    contentDescription = "Copy visible logs",
                    tint = HoshinoColors.TextMuted,
                    modifier = Modifier.size(18.dp),
                )
            }

            IconButton(onClick = { HoshinoContainerManager.clearLogs() }) {
                Icon(
                    imageVector = Icons.Rounded.DeleteSweep,
                    contentDescription = "Clear logs",
                    tint = HoshinoColors.TextMuted,
                    modifier = Modifier.size(18.dp),
                )
            }
        }

        if (filteredLogs.isEmpty()) {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = "No container log entries captured yet.",
                    style = HoshinoMonoTypography,
                    color = HoshinoColors.TextDim,
                )
            }
        } else {
            LazyColumn(
                state = listState,
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(12.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                items(items = filteredLogs, key = { it.id }) { entry ->
                    LogEntryRow(entry = entry)
                }
            }
        }
    }
}

@Composable
private fun FilterChipItem(
    label: String,
    selected: Boolean,
    accent: Color,
    onClick: () -> Unit,
) {
    Box(
        modifier = Modifier
            .clip(RoundedCornerShape(8.dp))
            .background(if (selected) accent.copy(alpha = 0.16f) else HoshinoColors.BgMain)
            .border(
                width = 1.dp,
                color = if (selected) accent else HoshinoColors.BorderSubtle,
                shape = RoundedCornerShape(8.dp),
            )
            .clickable(onClick = onClick)
            .padding(horizontal = 9.dp, vertical = 5.dp),
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = if (selected) accent else HoshinoColors.TextMuted,
        )
    }
}

@Composable
private fun LogEntryRow(entry: ContainerLogEntry) {
    val accent = levelColor(entry.level)
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(10.dp))
            .background(HoshinoColors.BgCard)
            .border(1.dp, HoshinoColors.BorderSubtle, RoundedCornerShape(10.dp))
            .padding(horizontal = 10.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(3.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Row(
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = entry.level.name,
                    style = MaterialTheme.typography.labelSmall,
                    color = accent,
                )
                Text(
                    text = entry.source,
                    style = MaterialTheme.typography.labelSmall,
                    color = HoshinoColors.PrimaryBlue,
                )
            }
            Text(
                text = entry.timestamp,
                style = MaterialTheme.typography.labelSmall,
                color = HoshinoColors.TextDim,
            )
        }
        Text(
            text = entry.message,
            style = HoshinoMonoTypography,
            color = HoshinoColors.TextMain,
        )
    }
}

private fun levelColor(level: ContainerLogLevel): Color = when (level) {
    ContainerLogLevel.INFO -> HoshinoColors.PrimaryCyan
    ContainerLogLevel.STDOUT -> HoshinoColors.StatusGreen
    ContainerLogLevel.WARN -> HoshinoColors.StatusAmber
    ContainerLogLevel.ERROR -> HoshinoColors.StatusRed
}
