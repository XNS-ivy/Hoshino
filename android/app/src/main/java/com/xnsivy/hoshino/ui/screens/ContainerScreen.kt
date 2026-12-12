package com.xnsivy.hoshino.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.ErrorOutline
import androidx.compose.material.icons.rounded.Language
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Stop
import androidx.compose.material.icons.rounded.WarningAmber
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
import androidx.compose.ui.graphics.RectangleShape
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.xnsivy.hoshino.container.ContainerRuntimeMode
import com.xnsivy.hoshino.container.ContainerState
import com.xnsivy.hoshino.container.ContainerStatus
import com.xnsivy.hoshino.container.HoshinoContainerManager
import com.xnsivy.hoshino.ui.components.HoshinoEyebrowTag
import com.xnsivy.hoshino.ui.components.HoshinoGradientButton
import com.xnsivy.hoshino.ui.components.HoshinoSecondaryButton
import com.xnsivy.hoshino.ui.components.HoshinoSharpCard
import com.xnsivy.hoshino.ui.components.HoshinoSharpTag
import com.xnsivy.hoshino.ui.theme.HoshinoMonoTypography
import com.xnsivy.hoshino.ui.theme.LocalHoshinoPalette
import kotlinx.coroutines.delay
import java.util.Locale

@Composable
fun ContainerScreen(
    state: ContainerState,
    onStartContainer: () -> Unit,
    onStopContainer: () -> Unit,
    onRestartContainer: () -> Unit,
    onOpenConsole: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val palette = LocalHoshinoPalette.current
    val scrollState = rememberScrollState()
    var backendPortInput by remember(state.config.backendPort) {
        mutableStateOf(state.config.backendPort.toString())
    }
    var llmPortInput by remember(state.config.localLlmPort) {
        mutableStateOf(state.config.localLlmPort.toString())
    }
    var remoteUrlInput by remember(state.config.remoteFrontendUrl) {
        mutableStateOf(state.config.remoteFrontendUrl)
    }
    var nowMs by remember { mutableLongStateOf(System.currentTimeMillis()) }

    LaunchedEffect(state.status, state.startedAtEpochMs) {
        if (state.status == ContainerStatus.RUNNING && state.startedAtEpochMs != null) {
            while (true) {
                nowMs = System.currentTimeMillis()
                delay(1_000L)
            }
        }
    }

    val uptimeSeconds = state.startedAtEpochMs?.let { ((nowMs - it) / 1000L).coerceAtLeast(0L) } ?: 0L
    val isRunningOrBooting = state.status == ContainerStatus.RUNNING || state.status == ContainerStatus.INITIALIZING

    Column(
        modifier = modifier
            .fillMaxSize()
            .verticalScroll(scrollState)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        // SEC-AND-01: Runtime Lifecycle Card
        HoshinoSharpCard(highlightAccent = palette.primaryPink) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    HoshinoEyebrowTag("SEC-AND-01 // ISOLATED :CONTAINER")
                    Text(
                        text = "Hoshino Runtime Engine",
                        style = MaterialTheme.typography.titleLarge,
                        color = palette.textMain,
                    )
                }
                HoshinoSharpTag(
                    text = state.ota.activeSlot.folderName().uppercase(),
                    textColor = palette.primaryPink,
                    borderColor = palette.borderGlow,
                )
            }

            Text(
                text = state.statusMessage,
                style = MaterialTheme.typography.bodyMedium,
                color = when (state.status) {
                    ContainerStatus.ERROR -> palette.statusRed
                    ContainerStatus.RUNNING -> palette.statusGreen
                    else -> palette.textMuted
                },
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                MetricBox(
                    label = "PID (:CONTAINER)",
                    value = state.activePid?.toString() ?: "—",
                    modifier = Modifier.weight(1f),
                )
                MetricBox(
                    label = "UPTIME",
                    value = if (state.startedAtEpochMs != null) formatDuration(uptimeSeconds) else "00:00",
                    modifier = Modifier.weight(1f),
                )
                MetricBox(
                    label = "DB / PGLITE",
                    value = if (state.dbConnected) "READY" else "OFFLINE",
                    modifier = Modifier.weight(1f),
                )
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                HoshinoGradientButton(
                    onClick = if (isRunningOrBooting) onRestartContainer else onStartContainer,
                    modifier = Modifier.weight(1f),
                ) {
                    Icon(
                        imageVector = if (isRunningOrBooting) Icons.Rounded.Refresh else Icons.Rounded.PlayArrow,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp),
                    )
                    Text(
                        text = if (isRunningOrBooting) "Restart" else "Start Container",
                        style = MaterialTheme.typography.labelLarge,
                    )
                }

                HoshinoSecondaryButton(
                    onClick = onStopContainer,
                    enabled = isRunningOrBooting,
                    accentColor = palette.statusRed,
                    modifier = Modifier.weight(1f),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Stop,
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
                accentColor = palette.accentLavender,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Icon(
                    imageVector = Icons.Rounded.Language,
                    contentDescription = null,
                    modifier = Modifier.size(18.dp),
                )
                Text(
                    text = "Open Embedded Web Console",
                    style = MaterialTheme.typography.labelLarge,
                )
            }
        }

        // Execution Mode & Ports Configuration
        HoshinoSharpCard {
            HoshinoEyebrowTag("RUNTIME MODE & LOOPBACK PORTS", palette.accentLavender)

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                val localSelected = state.config.runtimeMode == ContainerRuntimeMode.LOCAL_CONTAINER
                HoshinoSecondaryButton(
                    onClick = {
                        HoshinoContainerManager.updateConfig {
                            it.copy(runtimeMode = ContainerRuntimeMode.LOCAL_CONTAINER)
                        }
                    },
                    accentColor = if (localSelected) palette.primaryPink else palette.textMuted,
                    modifier = Modifier.weight(1f),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 10.dp),
                ) {
                    Text(
                        text = if (localSelected) "* Local Sandbox" else "Local Sandbox",
                        style = MaterialTheme.typography.labelLarge,
                    )
                }

                HoshinoSecondaryButton(
                    onClick = {
                        HoshinoContainerManager.updateConfig {
                            it.copy(runtimeMode = ContainerRuntimeMode.REMOTE_HOST)
                        }
                    },
                    accentColor = if (!localSelected) palette.primaryPink else palette.textMuted,
                    modifier = Modifier.weight(1f),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 10.dp),
                ) {
                    Text(
                        text = if (!localSelected) "* Remote Host" else "Remote Host",
                        style = MaterialTheme.typography.labelLarge,
                    )
                }
            }

            val fieldColors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = palette.primaryPink,
                unfocusedBorderColor = palette.borderStrong,
                focusedTextColor = palette.textMain,
                unfocusedTextColor = palette.textMain,
                focusedLabelColor = palette.primaryPink,
                unfocusedLabelColor = palette.textMuted,
            )

            if (state.config.runtimeMode == ContainerRuntimeMode.LOCAL_CONTAINER) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    OutlinedTextField(
                        value = backendPortInput,
                        onValueChange = { raw ->
                            backendPortInput = raw.filter { it.isDigit() }
                            backendPortInput.toIntOrNull()?.takeIf { it in 1024..65535 }?.let { port ->
                                HoshinoContainerManager.updateConfig { it.copy(backendPort = port) }
                            }
                        },
                        label = { Text("Backend Port") },
                        singleLine = true,
                        shape = RectangleShape,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        colors = fieldColors,
                        modifier = Modifier.weight(1f),
                    )
                    OutlinedTextField(
                        value = llmPortInput,
                        onValueChange = { raw ->
                            llmPortInput = raw.filter { it.isDigit() }
                            llmPortInput.toIntOrNull()?.takeIf { it in 1024..65535 }?.let { port ->
                                HoshinoContainerManager.updateConfig { it.copy(localLlmPort = port) }
                            }
                        },
                        label = { Text("Local LLM Port") },
                        singleLine = true,
                        shape = RectangleShape,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        colors = fieldColors,
                        modifier = Modifier.weight(1f),
                    )
                }
            } else {
                OutlinedTextField(
                    value = remoteUrlInput,
                    onValueChange = { raw ->
                        remoteUrlInput = raw
                        HoshinoContainerManager.updateConfig { it.copy(remoteFrontendUrl = raw) }
                    },
                    label = { Text("Remote Hoshino Web Console URL") },
                    singleLine = true,
                    shape = RectangleShape,
                    colors = fieldColors,
                    modifier = Modifier.fillMaxWidth(),
                )
            }

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(palette.surfaceInset, RectangleShape)
                    .border(1.dp, palette.borderSubtle, RectangleShape)
                    .padding(horizontal = 12.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Background WakeLock",
                        style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.SemiBold),
                        color = palette.textMain,
                    )
                    Text(
                        text = "Hold PARTIAL_WAKE_LOCK for Baileys WebSocket heartbeat",
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.textMuted,
                    )
                }
                Switch(
                    checked = state.config.acquireWakeLock,
                    onCheckedChange = { enabled ->
                        HoshinoContainerManager.updateConfig { it.copy(acquireWakeLock = enabled) }
                    },
                    colors = SwitchDefaults.colors(
                        checkedThumbColor = palette.onAccent,
                        checkedTrackColor = palette.primaryPink,
                        uncheckedTrackColor = palette.btnSecondaryBg,
                    ),
                )
            }
        }

        // Sandbox Payload Readiness Matrix
        HoshinoSharpCard {
            HoshinoEyebrowTag("SANDBOX PAYLOAD MATRIX", palette.primaryPink)
            Text(
                text = state.directories.containerRootPath,
                style = HoshinoMonoTypography,
                color = palette.textMuted,
            )

            PayloadRow(
                label = "Layer-1 Native Runtime (jniLibs/libnode.so)",
                ready = state.directories.runtimeBinaryDetected,
                detail = if (state.directories.nativeNodeLinked) {
                    state.directories.runtimeBinaryName ?: "libnode.so"
                } else {
                    "Companion / Missing libnode.so"
                },
            )
            PayloadRow(
                label = "Layer-2 OTA Slot (${state.ota.activeSlot.folderName()})",
                ready = state.directories.backendEntryDetected && state.directories.frontendDistDetected,
                detail = "v${state.ota.installedVersion}",
            )
            PayloadRow(
                label = "Persistent PGlite PGData (pgdata/)",
                ready = state.directories.pgDataInitialized || state.dbConnected,
                detail = if (state.dbConnected) "Online" else "Awaiting First Boot",
            )
            PayloadRow(
                label = "Local GGUF Model (models/*.gguf)",
                ready = state.directories.llmModelDetected,
                detail = state.localLlm.detectedModels.firstOrNull() ?: "No GGUF staged",
            )
        }
    }
}

@Composable
private fun MetricBox(
    label: String,
    value: String,
    modifier: Modifier = Modifier,
) {
    val palette = LocalHoshinoPalette.current
    Column(
        modifier = modifier
            .background(palette.surfaceInset, RectangleShape)
            .border(1.dp, palette.borderSubtle, RectangleShape)
            .padding(horizontal = 10.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = palette.textDim,
        )
        Text(
            text = value,
            style = HoshinoMonoTypography.copy(fontWeight = FontWeight.Bold),
            color = palette.primaryPink,
        )
    }
}

@Composable
private fun PayloadRow(
    label: String,
    ready: Boolean,
    detail: String,
) {
    val palette = LocalHoshinoPalette.current
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(palette.surfaceInset, RectangleShape)
            .border(
                1.dp,
                if (ready) palette.statusGreen.copy(alpha = 0.35f) else palette.borderSubtle,
                RectangleShape,
            )
            .padding(horizontal = 10.dp, vertical = 8.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Row(
            modifier = Modifier.weight(1f),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(
                imageVector = if (ready) Icons.Rounded.CheckCircle else Icons.Rounded.WarningAmber,
                contentDescription = null,
                tint = if (ready) palette.statusGreen else palette.statusAmber,
                modifier = Modifier.size(16.dp),
            )
            Text(
                text = label,
                style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Medium),
                color = palette.textMain,
            )
        }
        Text(
            text = detail,
            style = HoshinoMonoTypography,
            color = if (ready) palette.statusGreen else palette.textDim,
        )
    }
}

private fun formatDuration(totalSeconds: Long): String {
    val hours = totalSeconds / 3600L
    val mins = (totalSeconds % 3600L) / 60L
    val secs = totalSeconds % 60L
    return if (hours > 0) {
        String.format(Locale.US, "%02d:%02d:%02d", hours, mins, secs)
    } else {
        String.format(Locale.US, "%02d:%02d", mins, secs)
    }
}
