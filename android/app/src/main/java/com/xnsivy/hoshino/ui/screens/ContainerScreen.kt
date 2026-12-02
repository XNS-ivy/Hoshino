package com.xnsivy.hoshino.ui.screens

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.FolderOpen
import androidx.compose.material.icons.rounded.Language
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.PowerSettingsNew
import androidx.compose.material.icons.rounded.RestartAlt
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.Storage
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.xnsivy.hoshino.container.ContainerLogLevel
import com.xnsivy.hoshino.container.ContainerRuntimeMode
import com.xnsivy.hoshino.container.ContainerState
import com.xnsivy.hoshino.container.ContainerStatus
import com.xnsivy.hoshino.container.HoshinoContainerManager
import com.xnsivy.hoshino.ui.components.HoshinoGlassCard
import com.xnsivy.hoshino.ui.components.HoshinoGradientButton
import com.xnsivy.hoshino.ui.components.HoshinoSecondaryButton
import com.xnsivy.hoshino.ui.components.HoshinoStatusPill
import com.xnsivy.hoshino.ui.theme.HoshinoColors
import com.xnsivy.hoshino.ui.theme.HoshinoMonoTypography
import kotlinx.coroutines.delay

@Composable
fun ContainerScreen(
    state: ContainerState,
    onStartContainer: () -> Unit,
    onStopContainer: () -> Unit,
    onRestartContainer: () -> Unit,
    onOpenConsole: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    val scrollState = rememberScrollState()

    var backendPortText by remember(state.config.backendPort) {
        mutableStateOf(state.config.backendPort.toString())
    }
    var frontendPortText by remember(state.config.frontendPort) {
        mutableStateOf(state.config.frontendPort.toString())
    }
    var remoteUrlText by remember(state.config.remoteFrontendUrl) {
        mutableStateOf(state.config.remoteFrontendUrl)
    }
    var configFeedback by remember { mutableStateOf<String?>(null) }

    var nowEpochMs by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(state.startedAtEpochMs, state.status) {
        while (state.startedAtEpochMs != null && state.status == ContainerStatus.RUNNING) {
            nowEpochMs = System.currentTimeMillis()
            delay(1000L)
        }
    }

    val uptimeFormatted = remember(state.startedAtEpochMs, nowEpochMs, state.status) {
        val startedAt = state.startedAtEpochMs
        if (startedAt == null || state.status != ContainerStatus.RUNNING) {
            "--:--:--"
        } else {
            val totalSeconds = ((nowEpochMs - startedAt).coerceAtLeast(0L)) / 1000L
            val hours = totalSeconds / 3600L
            val minutes = (totalSeconds % 3600L) / 60L
            val seconds = totalSeconds % 60L
            "%02d:%02d:%02d".format(hours, minutes, seconds)
        }
    }

    Column(
        modifier = modifier
            .fillMaxSize()
            .verticalScroll(scrollState)
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        // 1. Runtime Control Card
        HoshinoGlassCard(highlighted = state.status == ContainerStatus.RUNNING) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text(
                        text = "Hoshino Container Shell",
                        style = MaterialTheme.typography.titleLarge,
                        color = HoshinoColors.TextMain,
                    )
                    Text(
                        text = if (state.config.runtimeMode == ContainerRuntimeMode.LOCAL_CONTAINER) {
                            "Mode: Isolated Android Sandbox"
                        } else {
                            "Mode: Companion / Remote Host"
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = HoshinoColors.TextMuted,
                    )
                }
                HoshinoStatusPill(status = state.status)
            }

            Text(
                text = state.statusMessage,
                style = MaterialTheme.typography.bodyMedium,
                color = when (state.status) {
                    ContainerStatus.ERROR -> HoshinoColors.StatusRed
                    ContainerStatus.RUNNING -> HoshinoColors.TextMain
                    else -> HoshinoColors.TextMuted
                },
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                MetricBox(
                    label = "UPTIME",
                    value = uptimeFormatted,
                    modifier = Modifier.weight(1f),
                )
                MetricBox(
                    label = "PROCESS",
                    value = when {
                        state.activePid != null -> "PID ${state.activePid}"
                        state.attachedToExternalDaemon -> "Daemon OK"
                        else -> "None"
                    },
                    modifier = Modifier.weight(1f),
                )
                MetricBox(
                    label = "API HEALTH",
                    value = if (state.backendReachable) "Reachable" else "Offline",
                    valueColor = if (state.backendReachable) {
                        HoshinoColors.StatusGreen
                    } else {
                        HoshinoColors.TextMuted
                    },
                    modifier = Modifier.weight(1f),
                )
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                if (state.status == ContainerStatus.STOPPED || state.status == ContainerStatus.ERROR) {
                    HoshinoGradientButton(
                        onClick = onStartContainer,
                        modifier = Modifier.weight(1f),
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.PlayArrow,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp),
                        )
                        Text(
                            text = if (state.status == ContainerStatus.ERROR) "Retry" else "Start",
                            style = MaterialTheme.typography.labelLarge,
                        )
                    }
                } else {
                    HoshinoSecondaryButton(
                        onClick = onRestartContainer,
                        enabled = state.status != ContainerStatus.INITIALIZING,
                        accentColor = HoshinoColors.PrimaryCyan,
                        modifier = Modifier.weight(1f),
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.RestartAlt,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp),
                        )
                        Text(
                            text = "Restart",
                            style = MaterialTheme.typography.labelLarge,
                        )
                    }
                }

                HoshinoSecondaryButton(
                    onClick = onStopContainer,
                    enabled = state.status != ContainerStatus.STOPPED,
                    accentColor = HoshinoColors.StatusRed,
                    modifier = Modifier.weight(1f),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.PowerSettingsNew,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp),
                    )
                    Text(
                        text = "Stop",
                        style = MaterialTheme.typography.labelLarge,
                    )
                }
            }

            HoshinoSecondaryButton(
                onClick = onOpenConsole,
                accentColor = HoshinoColors.PrimaryBlue,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Icon(
                    imageVector = Icons.Rounded.Language,
                    contentDescription = null,
                    modifier = Modifier.size(18.dp),
                )
                Text(
                    text = "Open Web Console Tab",
                    style = MaterialTheme.typography.labelLarge,
                )
            }
        }

        // 2. Runtime Mode & Endpoint Configuration Card
        HoshinoGlassCard {
            Text(
                text = "Runtime Mode & Endpoints",
                style = MaterialTheme.typography.titleMedium,
                color = HoshinoColors.TextMain,
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                ModeChip(
                    title = "Local Sandbox",
                    subtitle = "127.0.0.1:${state.config.backendPort}",
                    selected = state.config.runtimeMode == ContainerRuntimeMode.LOCAL_CONTAINER,
                    onClick = {
                        HoshinoContainerManager.updateConfig {
                            it.copy(runtimeMode = ContainerRuntimeMode.LOCAL_CONTAINER)
                        }
                        configFeedback = "Switched to Local Sandbox mode."
                    },
                    modifier = Modifier.weight(1f),
                )
                ModeChip(
                    title = "Remote / LAN",
                    subtitle = "Dev Server Bridge",
                    selected = state.config.runtimeMode == ContainerRuntimeMode.REMOTE_HOST,
                    onClick = {
                        HoshinoContainerManager.updateConfig {
                            it.copy(runtimeMode = ContainerRuntimeMode.REMOTE_HOST)
                        }
                        configFeedback = "Switched to Remote / LAN Host mode."
                    },
                    modifier = Modifier.weight(1f),
                )
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                HoshinoTextField(
                    value = backendPortText,
                    onValueChange = { backendPortText = it.filter(Char::isDigit).take(5) },
                    label = "Backend Port",
                    keyboardType = KeyboardType.Number,
                    modifier = Modifier.weight(1f),
                )
                HoshinoTextField(
                    value = frontendPortText,
                    onValueChange = { frontendPortText = it.filter(Char::isDigit).take(5) },
                    label = "Frontend Port",
                    keyboardType = KeyboardType.Number,
                    modifier = Modifier.weight(1f),
                )
            }

            if (state.config.runtimeMode == ContainerRuntimeMode.REMOTE_HOST) {
                HoshinoTextField(
                    value = remoteUrlText,
                    onValueChange = { remoteUrlText = it },
                    label = "Remote Frontend / Host URL",
                    keyboardType = KeyboardType.Uri,
                    modifier = Modifier.fillMaxWidth(),
                )
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(
                    modifier = Modifier.weight(1f),
                    verticalArrangement = Arrangement.spacedBy(2.dp),
                ) {
                    Text(
                        text = "Foreground Partial WakeLock",
                        style = MaterialTheme.typography.bodyMedium,
                        color = HoshinoColors.TextMain,
                    )
                    Text(
                        text = "Keeps WhatsApp sockets alive when display turns off",
                        style = MaterialTheme.typography.bodySmall,
                        color = HoshinoColors.TextMuted,
                    )
                }
                Switch(
                    checked = state.config.acquireWakeLock,
                    onCheckedChange = { enabled ->
                        HoshinoContainerManager.updateConfig {
                            it.copy(acquireWakeLock = enabled)
                        }
                    },
                    colors = SwitchDefaults.colors(
                        checkedThumbColor = HoshinoColors.OnAccentDark,
                        checkedTrackColor = HoshinoColors.PrimaryCyan,
                        uncheckedThumbColor = HoshinoColors.TextMuted,
                        uncheckedTrackColor = HoshinoColors.BgCardHover,
                    ),
                )
            }

            HoshinoSecondaryButton(
                onClick = {
                    val parsedBackend = backendPortText.toIntOrNull()
                    val parsedFrontend = frontendPortText.toIntOrNull()
                    if (parsedBackend == null || parsedBackend !in 1024..65535) {
                        configFeedback = "Invalid backend port (use 1024-65535)."
                        return@HoshinoSecondaryButton
                    }
                    if (parsedFrontend == null || parsedFrontend !in 1024..65535) {
                        configFeedback = "Invalid frontend port (use 1024-65535)."
                        return@HoshinoSecondaryButton
                    }
                    val trimmedRemote = remoteUrlText.trim()
                    if (state.config.runtimeMode == ContainerRuntimeMode.REMOTE_HOST && trimmedRemote.isEmpty()) {
                        configFeedback = "Remote URL cannot be empty."
                        return@HoshinoSecondaryButton
                    }
                    HoshinoContainerManager.updateConfig { current ->
                        current.copy(
                            backendPort = parsedBackend,
                            frontendPort = parsedFrontend,
                            remoteFrontendUrl = trimmedRemote.ifEmpty { current.remoteFrontendUrl },
                        )
                    }
                    HoshinoContainerManager.appendLog(
                        ContainerLogLevel.INFO,
                        "Config",
                        "Updated ports (backend=$parsedBackend, frontend=$parsedFrontend)",
                    )
                    configFeedback = "Configuration saved. Restart container if already running."
                },
                accentColor = HoshinoColors.PrimaryCyan,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Text("Save Endpoint Settings", style = MaterialTheme.typography.labelLarge)
            }

            configFeedback?.let { feedback ->
                Text(
                    text = feedback,
                    style = MaterialTheme.typography.bodySmall,
                    color = HoshinoColors.PrimaryCyan,
                )
            }

            EndpointSummaryRow(
                label = "Resolved API",
                value = state.config.resolveBackendBaseUrl(),
            )
            EndpointSummaryRow(
                label = "Console Target",
                value = state.config.resolveConsoleUrl(state.directories.frontendDistDetected),
            )
        }

        // 3. Sandbox Filesystem & Runtime Payload Readiness
        HoshinoGlassCard {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Storage,
                        contentDescription = null,
                        tint = HoshinoColors.PrimaryCyan,
                        modifier = Modifier.size(18.dp),
                    )
                    Text(
                        text = "Sandbox Root & Payload Status",
                        style = MaterialTheme.typography.titleMedium,
                        color = HoshinoColors.TextMain,
                    )
                }

                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(8.dp))
                        .background(HoshinoColors.BgCardHover)
                        .clickable {
                            copyToClipboard(
                                context = context,
                                label = "Hoshino Sandbox Root",
                                text = state.directories.containerRootPath,
                            )
                            configFeedback = "Copied sandbox path to clipboard."
                        }
                        .padding(horizontal = 8.dp, vertical = 5.dp),
                ) {
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.ContentCopy,
                            contentDescription = "Copy path",
                            tint = HoshinoColors.TextMuted,
                            modifier = Modifier.size(13.dp),
                        )
                        Text(
                            text = "Copy Root",
                            style = MaterialTheme.typography.labelSmall,
                            color = HoshinoColors.TextMuted,
                        )
                    }
                }
            }

            ReadinessRow(
                title = "ARM64 JS Runtime",
                detail = state.directories.runtimeBinaryName ?: "Not staged (expects runtime/bun or runtime/node)",
                ready = state.directories.runtimeBinaryDetected,
            )
            ReadinessRow(
                title = "Hoshino Backend Bundle",
                detail = if (state.directories.backendEntryDetected) {
                    "backend/dist/index.js detected"
                } else {
                    "Pending bundle at backend/dist/index.js"
                },
                ready = state.directories.backendEntryDetected,
            )
            ReadinessRow(
                title = "Offline Frontend Bundle",
                detail = if (state.directories.frontendDistDetected) {
                    "frontend/index.html detected"
                } else {
                    "Pending static build at frontend/index.html"
                },
                ready = state.directories.frontendDistDetected,
            )

            Spacer(modifier = Modifier.height(2.dp))

            DirectoryPathItem("root", state.directories.containerRootPath)
            DirectoryPathItem("runtime", state.directories.runtimePath)
            DirectoryPathItem("backend", state.directories.backendPath)
            DirectoryPathItem("frontend", state.directories.frontendPath)
            DirectoryPathItem("pgdata", state.directories.pgDataPath)
            DirectoryPathItem("logs", state.directories.logsPath)
        }
    }
}

@Composable
private fun MetricBox(
    label: String,
    value: String,
    modifier: Modifier = Modifier,
    valueColor: Color = HoshinoColors.TextMain,
) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .background(HoshinoColors.BgMain.copy(alpha = 0.7f))
            .border(1.dp, HoshinoColors.BorderSubtle, RoundedCornerShape(12.dp))
            .padding(horizontal = 10.dp, vertical = 9.dp),
        verticalArrangement = Arrangement.spacedBy(3.dp),
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = HoshinoColors.TextDim,
        )
        Text(
            text = value,
            style = HoshinoMonoTypography,
            fontWeight = FontWeight.SemiBold,
            color = valueColor,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }
}

@Composable
private fun ModeChip(
    title: String,
    subtitle: String,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val bgColor = if (selected) HoshinoColors.PrimaryCyan.copy(alpha = 0.14f) else HoshinoColors.BgMain
    val borderColor = if (selected) HoshinoColors.PrimaryCyan else HoshinoColors.BorderSubtle

    Column(
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .background(bgColor)
            .border(1.dp, borderColor, RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 10.dp),
        verticalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        Text(
            text = title,
            style = MaterialTheme.typography.labelLarge,
            color = if (selected) HoshinoColors.PrimaryCyan else HoshinoColors.TextMain,
        )
        Text(
            text = subtitle,
            style = MaterialTheme.typography.labelSmall,
            color = HoshinoColors.TextMuted,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }
}

@Composable
private fun HoshinoTextField(
    value: String,
    onValueChange: (String) -> Unit,
    label: String,
    keyboardType: KeyboardType,
    modifier: Modifier = Modifier,
) {
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        label = { Text(label, style = MaterialTheme.typography.bodySmall) },
        singleLine = true,
        textStyle = HoshinoMonoTypography.copy(color = HoshinoColors.TextMain),
        keyboardOptions = KeyboardOptions(keyboardType = keyboardType),
        shape = RoundedCornerShape(12.dp),
        colors = OutlinedTextFieldDefaults.colors(
            focusedBorderColor = HoshinoColors.PrimaryCyan,
            unfocusedBorderColor = HoshinoColors.BorderElevated,
            focusedLabelColor = HoshinoColors.PrimaryCyan,
            unfocusedLabelColor = HoshinoColors.TextMuted,
            cursorColor = HoshinoColors.PrimaryCyan,
            focusedContainerColor = HoshinoColors.BgMain,
            unfocusedContainerColor = HoshinoColors.BgMain,
        ),
        modifier = modifier,
    )
}

@Composable
private fun EndpointSummaryRow(
    label: String,
    value: String,
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.bodySmall,
            color = HoshinoColors.TextMuted,
        )
        Text(
            text = value,
            style = HoshinoMonoTypography,
            color = HoshinoColors.PrimaryBlue,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }
}

@Composable
private fun ReadinessRow(
    title: String,
    detail: String,
    ready: Boolean,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(10.dp))
            .background(HoshinoColors.BgMain.copy(alpha = 0.65f))
            .padding(horizontal = 10.dp, vertical = 8.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(
            imageVector = if (ready) Icons.Rounded.CheckCircle else Icons.Rounded.Schedule,
            contentDescription = null,
            tint = if (ready) HoshinoColors.StatusGreen else HoshinoColors.StatusAmber,
            modifier = Modifier.size(18.dp),
        )
        Column(verticalArrangement = Arrangement.spacedBy(1.dp)) {
            Text(
                text = title,
                style = MaterialTheme.typography.bodyMedium,
                fontWeight = FontWeight.Medium,
                color = HoshinoColors.TextMain,
            )
            Text(
                text = detail,
                style = MaterialTheme.typography.labelSmall,
                color = HoshinoColors.TextMuted,
            )
        }
    }
}

@Composable
private fun DirectoryPathItem(
    tag: String,
    path: String,
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(
            imageVector = Icons.Rounded.FolderOpen,
            contentDescription = null,
            tint = HoshinoColors.TextDim,
            modifier = Modifier.size(14.dp),
        )
        Text(
            text = "$tag:",
            style = MaterialTheme.typography.labelSmall,
            color = HoshinoColors.PrimaryCyan,
        )
        Text(
            text = path,
            style = MaterialTheme.typography.labelSmall,
            color = HoshinoColors.TextMuted,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }
}

private fun copyToClipboard(
    context: Context,
    label: String,
    text: String,
) {
    val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager ?: return
    clipboard.setPrimaryClip(ClipData.newPlainText(label, text))
}
