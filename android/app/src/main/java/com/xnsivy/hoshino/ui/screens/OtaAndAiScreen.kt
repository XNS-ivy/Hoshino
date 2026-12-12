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
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Cancel
import androidx.compose.material.icons.rounded.CloudDownload
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Memory
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Restore
import androidx.compose.material.icons.rounded.Security
import androidx.compose.material.icons.rounded.Stop
import androidx.compose.material.icons.rounded.WarningAmber
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.RectangleShape
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.xnsivy.hoshino.BuildConfig
import com.xnsivy.hoshino.container.ContainerFilesystemLayout
import com.xnsivy.hoshino.container.ContainerState
import com.xnsivy.hoshino.container.HoshinoContainerManager
import com.xnsivy.hoshino.container.OtaPhase
import com.xnsivy.hoshino.container.OtaSlot
import com.xnsivy.hoshino.llm.LlamaEngine
import com.xnsivy.hoshino.llm.LlamaJniBridge
import com.xnsivy.hoshino.llm.LlmModelPreset
import com.xnsivy.hoshino.llm.LocalLlmHttpServer
import com.xnsivy.hoshino.llm.ModelDownloadManager
import com.xnsivy.hoshino.llm.ModelDownloadPhase
import com.xnsivy.hoshino.ui.components.HoshinoEyebrowTag
import com.xnsivy.hoshino.ui.components.HoshinoGradientButton
import com.xnsivy.hoshino.ui.components.HoshinoSecondaryButton
import com.xnsivy.hoshino.ui.components.HoshinoSharpCard
import com.xnsivy.hoshino.ui.components.HoshinoSharpTag
import com.xnsivy.hoshino.ui.theme.HoshinoMonoTypography
import com.xnsivy.hoshino.ui.theme.LocalHoshinoPalette
import kotlinx.coroutines.launch
import java.io.File

@Composable
fun OtaAndAiScreen(
    state: ContainerState,
    onCheckOta: () -> Unit,
    onStageOta: () -> Unit,
    onOpenRolloutSheet: () -> Unit,
    onRollbackOta: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val palette = LocalHoshinoPalette.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val ota = state.ota
    val llm = state.localLlm
    val downloadState by ModelDownloadManager.downloadState.collectAsStateWithLifecycle()
    val ramSnapshot = remember(context) { LlamaEngine.readDeviceRam(context) }
    val nativeLlamaReady = remember { LlamaJniBridge.isCompiledWithLlama() }

    var repoInput by remember(state.config.githubRepoSlug) {
        mutableStateOf(state.config.githubRepoSlug)
    }

    Column(
        modifier = modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        // SEC-AND-07 Section 1: Layer-2 Repo OTA Bundle Updater
        HoshinoSharpCard(highlightAccent = palette.primaryPink) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    HoshinoEyebrowTag("SEC-AND-07 // LAYER-2 REPO OTA")
                    Text(
                        text = "GitHub Bundle Updater",
                        style = MaterialTheme.typography.titleLarge,
                        color = palette.textMain,
                    )
                }
                HoshinoSharpTag(
                    text = "NATIVE v${BuildConfig.VERSION_CODE}",
                    textColor = palette.accentLavender,
                    borderColor = palette.accentLavender,
                )
            }

            OutlinedTextField(
                value = repoInput,
                onValueChange = { raw ->
                    repoInput = raw
                    HoshinoContainerManager.updateConfig { it.copy(githubRepoSlug = raw.trim()) }
                },
                label = { Text("GitHub Repository (owner/repo)") },
                singleLine = true,
                shape = RectangleShape,
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = palette.primaryPink,
                    unfocusedBorderColor = palette.borderStrong,
                    focusedTextColor = palette.textMain,
                    unfocusedTextColor = palette.textMain,
                    focusedLabelColor = palette.primaryPink,
                    unfocusedLabelColor = palette.textMuted,
                ),
                modifier = Modifier.fillMaxWidth(),
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                SlotStatusTile(
                    slotName = "SLOT A",
                    isActive = ota.activeSlot == OtaSlot.SLOT_A,
                    version = if (ota.activeSlot == OtaSlot.SLOT_A) ota.installedVersion else "STANDBY",
                    modifier = Modifier.weight(1f),
                )
                SlotStatusTile(
                    slotName = "SLOT B",
                    isActive = ota.activeSlot == OtaSlot.SLOT_B,
                    version = if (ota.activeSlot == OtaSlot.SLOT_B) ota.installedVersion else "STANDBY",
                    modifier = Modifier.weight(1f),
                )
            }

            Text(
                text = ota.statusMessage,
                style = MaterialTheme.typography.bodyMedium,
                color = if (ota.requiresApkUpgrade || ota.phase == OtaPhase.ERROR) {
                    palette.statusAmber
                } else {
                    palette.textMuted
                },
            )

            if (ota.requiresApkUpgrade && ota.latestManifest != null) {
                val nativeNeedsVersion = ota.latestManifest.requiresApkUpgrade(BuildConfig.VERSION_CODE)
                val gateMsg = if (nativeNeedsVersion) {
                    "Release v${ota.latestManifest.bundleVersion} requires Layer-1 APK versionCode >= ${ota.latestManifest.minNativeVersion}. Upgrade APK from GitHub Releases first."
                } else {
                    "Bundle v${ota.latestManifest.bundleVersion} requires full-native Layer-1 APK (libnode.so + JNI bridge). Install app-debug.apk from GitHub Actions CI."
                }
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(palette.statusAmberBg, RectangleShape)
                        .border(1.dp, palette.statusAmber, RectangleShape)
                        .padding(10.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(
                        imageVector = Icons.Rounded.WarningAmber,
                        contentDescription = null,
                        tint = palette.statusAmber,
                        modifier = Modifier.size(18.dp),
                    )
                    Text(
                        text = gateMsg,
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.statusAmber,
                    )
                }
            }

            if (ota.latestManifest != null) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(palette.surfaceInset, RectangleShape)
                        .border(1.dp, palette.borderSubtle, RectangleShape)
                        .padding(10.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    Text(
                        text = "RELEASE v${ota.latestManifest.bundleVersion} (${ota.latestManifest.sizeBytes / (1024 * 1024)} MB)",
                        style = HoshinoMonoTypography.copy(fontWeight = FontWeight.Bold),
                        color = palette.primaryPink,
                    )
                    Text(
                        text = "SHA-256: ${ota.latestManifest.sha256.take(18)}...",
                        style = HoshinoMonoTypography,
                        color = palette.textDim,
                    )
                    ota.latestManifest.changelog.take(3).forEach { note ->
                        Text(
                            text = "- $note",
                            style = MaterialTheme.typography.bodySmall,
                            color = palette.textMain,
                        )
                    }
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                HoshinoSecondaryButton(
                    onClick = onCheckOta,
                    enabled = ota.phase != OtaPhase.CHECKING,
                    accentColor = palette.primaryPink,
                    modifier = Modifier.weight(1f),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 10.dp),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Refresh,
                        contentDescription = null,
                        modifier = Modifier.size(16.dp),
                    )
                    Text(
                        text = if (ota.phase == OtaPhase.CHECKING) "Checking..." else "Check Repo",
                        style = MaterialTheme.typography.labelLarge,
                    )
                }

                HoshinoGradientButton(
                    onClick = if (ota.phase != OtaPhase.IDLE && ota.phase != OtaPhase.ERROR) {
                        onOpenRolloutSheet
                    } else {
                        onStageOta
                    },
                    enabled = ota.latestManifest != null && !ota.requiresApkUpgrade,
                    modifier = Modifier.weight(1f),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 10.dp),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.CloudDownload,
                        contentDescription = null,
                        modifier = Modifier.size(16.dp),
                    )
                    Text(
                        text = "Stage ${ota.activeSlot.other().folderName()}",
                        style = MaterialTheme.typography.labelLarge,
                    )
                }
            }

            HoshinoSecondaryButton(
                onClick = onRollbackOta,
                accentColor = palette.statusAmber,
                modifier = Modifier.fillMaxWidth(),
                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp),
            ) {
                Icon(
                    imageVector = Icons.Rounded.Restore,
                    contentDescription = null,
                    modifier = Modifier.size(16.dp),
                )
                Text(
                    text = "Rollback to Standby Slot (${ota.activeSlot.other().folderName()})",
                    style = MaterialTheme.typography.labelLarge,
                )
            }
        }

        // SEC-AND-07 Section 2: Privacy-First On-Device Small LLM Engine
        HoshinoSharpCard(highlightAccent = palette.accentLavender) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    HoshinoEyebrowTag("IDEA 4 // LOCAL SMALL LLM", palette.accentLavender)
                    Text(
                        text = "Privacy Inference Engine",
                        style = MaterialTheme.typography.titleLarge,
                        color = palette.textMain,
                    )
                }
                HoshinoSharpTag(
                    text = if (llm.available) "ONLINE :${state.config.localLlmPort}" else "STANDBY",
                    textColor = if (llm.available) palette.statusGreen else palette.statusAmber,
                    borderColor = if (llm.available) palette.statusGreen else palette.statusAmber,
                )
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(
                    imageVector = Icons.Rounded.Security,
                    contentDescription = null,
                    tint = palette.statusGreen,
                    modifier = Modifier.size(16.dp),
                )
                Text(
                    text = buildString {
                        append("Loopback ${llm.endpoint} · ")
                        append(if (nativeLlamaReady) "llama.cpp JNI Linked" else "Stub Fallback")
                        if (ramSnapshot.totalRamMb > 0) {
                            append(" · RAM ${ramSnapshot.availableRamMb}/${ramSnapshot.totalRamMb} MB")
                        }
                        if (llm.ramUsageMb > 0) {
                            append(" · Loaded ~${llm.ramUsageMb} MB")
                        }
                    },
                    style = HoshinoMonoTypography,
                    color = palette.textMuted,
                )
            }

            if (ramSnapshot.isLowRamDevice) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(palette.statusAmberBg, RectangleShape)
                        .border(1.dp, palette.statusAmber, RectangleShape)
                        .padding(10.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(
                        imageVector = Icons.Rounded.WarningAmber,
                        contentDescription = null,
                        tint = palette.statusAmber,
                        modifier = Modifier.size(16.dp),
                    )
                    Text(
                        text = "Device RAM < 6 GB (${ramSnapshot.totalRamMb} MB). Prefer Qwen2.5-0.5B-Instruct (Q4_K_M) for safe parallel PGlite operation.",
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.statusAmber,
                    )
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                HoshinoGradientButton(
                    onClick = {
                        if (llm.available) {
                            LocalLlmHttpServer.stop()
                        } else {
                            LocalLlmHttpServer.start(context, state.config.localLlmPort)
                        }
                    },
                    modifier = Modifier.weight(1f),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 9.dp),
                ) {
                    Icon(
                        imageVector = if (llm.available) Icons.Rounded.Stop else Icons.Rounded.PlayArrow,
                        contentDescription = null,
                        modifier = Modifier.size(16.dp),
                    )
                    Text(
                        text = if (llm.available) "Stop Loopback" else "Start :${state.config.localLlmPort}",
                        style = MaterialTheme.typography.labelLarge,
                    )
                }

                HoshinoSecondaryButton(
                    onClick = { scope.launch { LlamaEngine.unloadModel("User requested unload") } },
                    enabled = llm.ramUsageMb > 0,
                    accentColor = palette.statusAmber,
                    modifier = Modifier.weight(1f),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 9.dp),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Memory,
                        contentDescription = null,
                        modifier = Modifier.size(16.dp),
                    )
                    Text("Unload RAM", style = MaterialTheme.typography.labelLarge)
                }
            }

            if (downloadState.phase == ModelDownloadPhase.DOWNLOADING ||
                downloadState.phase == ModelDownloadPhase.VERIFYING
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(palette.surfaceInset, RectangleShape)
                        .border(1.dp, palette.accentLavender, RectangleShape)
                        .padding(10.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            text = downloadState.message,
                            style = HoshinoMonoTypography,
                            color = palette.textMain,
                            modifier = Modifier.weight(1f),
                        )
                        IconButton(
                            onClick = { ModelDownloadManager.cancelDownload() },
                            modifier = Modifier.size(28.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Cancel,
                                contentDescription = "Cancel download",
                                tint = palette.statusRed,
                                modifier = Modifier.size(18.dp),
                            )
                        }
                    }
                    LinearProgressIndicator(
                        progress = { downloadState.progressPercent / 100f },
                        color = palette.accentLavender,
                        trackColor = palette.bgCard,
                        strokeCap = StrokeCap.Square,
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
            } else if (downloadState.phase == ModelDownloadPhase.ERROR) {
                Text(
                    text = downloadState.message,
                    style = MaterialTheme.typography.bodySmall,
                    color = palette.statusRed,
                )
            }

            ModelDownloadManager.PRESETS.forEach { preset ->
                val installed = llm.detectedModels.any { it.equals(preset.fileName, ignoreCase = true) }
                val isLoaded = LlamaEngine.getLoadedModelName().equals(preset.fileName, ignoreCase = true) &&
                    llm.ramUsageMb > 0
                val isDownloadingThis = downloadState.activePresetId == preset.id &&
                    (downloadState.phase == ModelDownloadPhase.DOWNLOADING ||
                        downloadState.phase == ModelDownloadPhase.VERIFYING)

                ModelPresetRow(
                    preset = preset,
                    installed = installed,
                    isLoaded = isLoaded,
                    isDownloading = isDownloadingThis,
                    nativeCompiled = nativeLlamaReady,
                    onDownload = { ModelDownloadManager.startDownload(context, preset) },
                    onLoadOrUnload = {
                        scope.launch {
                            if (isLoaded) {
                                LlamaEngine.unloadModel("Manual toggle")
                            } else {
                                val file = File(ContainerFilesystemLayout.modelsDir(context), preset.fileName)
                                LlamaEngine.loadModel(context, file)
                                if (!LocalLlmHttpServer.isRunning()) {
                                    LocalLlmHttpServer.start(context, state.config.localLlmPort)
                                }
                            }
                        }
                    },
                    onDelete = { ModelDownloadManager.deleteModel(context, preset.fileName) },
                )
            }

            AiToggleRow(
                title = "Unread Chat Summarizer (WebUI)",
                subtitle = "Adds Summarize button in ChatConsoleModal",
                checked = llm.chatSummaryEnabled,
                onCheckedChange = { enabled ->
                    HoshinoContainerManager.updateLocalLlmPrefs { it.copy(chatSummaryEnabled = enabled) }
                },
            )
            AiToggleRow(
                title = "Crashlytics Issue Triage",
                subtitle = "Analyzes redacted stacks & breadcrumbs locally",
                checked = llm.crashTriageEnabled,
                onCheckedChange = { enabled ->
                    HoshinoContainerManager.updateLocalLlmPrefs { it.copy(crashTriageEnabled = enabled) }
                },
            )
            AiToggleRow(
                title = "Auto-Unload Model RAM (${state.config.autoUnloadLlmMinutes}m Idle)",
                subtitle = "Frees native GGUF weights automatically on idle or low RAM",
                checked = state.config.autoUnloadLlmMinutes > 0,
                onCheckedChange = { enabled ->
                    HoshinoContainerManager.updateConfig {
                        it.copy(autoUnloadLlmMinutes = if (enabled) ContainerConfigDefaultUnload else 0)
                    }
                },
            )
        }
    }
}

private const val ContainerConfigDefaultUnload = 5

@Composable
private fun ModelPresetRow(
    preset: LlmModelPreset,
    installed: Boolean,
    isLoaded: Boolean,
    isDownloading: Boolean,
    nativeCompiled: Boolean,
    onDownload: () -> Unit,
    onLoadOrUnload: () -> Unit,
    onDelete: () -> Unit,
) {
    val palette = LocalHoshinoPalette.current
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(palette.surfaceInset, RectangleShape)
            .border(
                1.dp,
                if (isLoaded) palette.statusGreen else palette.borderSubtle,
                RectangleShape,
            )
            .padding(10.dp),
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(
                    text = preset.displayName,
                    style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold),
                    color = palette.textMain,
                )
                Text(
                    text = "~${preset.approxSizeMb} MB · Recommended >= ${preset.minRecommendedRamMb / 1024} GB RAM",
                    style = HoshinoMonoTypography,
                    color = palette.textDim,
                )
            }
            HoshinoSharpTag(
                text = when {
                    isLoaded -> "LOADED"
                    installed -> "READY"
                    else -> "GGUF"
                },
                textColor = if (isLoaded) palette.statusGreen else if (installed) palette.primaryPink else palette.textMuted,
                borderColor = if (isLoaded) palette.statusGreen else if (installed) palette.primaryPink else palette.borderSubtle,
            )
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (!installed) {
                HoshinoSecondaryButton(
                    onClick = onDownload,
                    enabled = !isDownloading,
                    accentColor = palette.accentLavender,
                    modifier = Modifier.weight(1f),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 7.dp),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.CloudDownload,
                        contentDescription = null,
                        modifier = Modifier.size(15.dp),
                    )
                    Text(
                        text = if (isDownloading) "Downloading..." else "Download GGUF",
                        style = MaterialTheme.typography.labelLarge,
                    )
                }
            } else {
                HoshinoSecondaryButton(
                    onClick = onLoadOrUnload,
                    enabled = nativeCompiled || isLoaded,
                    accentColor = if (isLoaded) palette.statusAmber else palette.statusGreen,
                    modifier = Modifier.weight(1f),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 7.dp),
                ) {
                    Text(
                        text = when {
                            isLoaded -> "Unload Weights"
                            nativeCompiled -> "Load into RAM"
                            else -> "GGUF Ready (CI NDK Needed)"
                        },
                        style = MaterialTheme.typography.labelLarge,
                    )
                }
                IconButton(onClick = onDelete, modifier = Modifier.size(32.dp)) {
                    Icon(
                        imageVector = Icons.Rounded.DeleteOutline,
                        contentDescription = "Delete GGUF",
                        tint = palette.statusRed,
                        modifier = Modifier.size(18.dp),
                    )
                }
            }
        }
    }
}

@Composable
private fun SlotStatusTile(
    slotName: String,
    isActive: Boolean,
    version: String,
    modifier: Modifier = Modifier,
) {
    val palette = LocalHoshinoPalette.current
    Column(
        modifier = modifier
            .background(palette.surfaceInset, RectangleShape)
            .border(
                1.dp,
                if (isActive) palette.primaryPink else palette.borderSubtle,
                RectangleShape,
            )
            .padding(10.dp),
        verticalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        Text(
            text = if (isActive) "$slotName (ACTIVE)" else slotName,
            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
            color = if (isActive) palette.primaryPink else palette.textDim,
        )
        Text(
            text = if (version == "STANDBY") version else "v$version",
            style = HoshinoMonoTypography.copy(fontWeight = FontWeight.Bold),
            color = palette.textMain,
        )
    }
}

@Composable
private fun AiToggleRow(
    title: String,
    subtitle: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
) {
    val palette = LocalHoshinoPalette.current
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(palette.surfaceInset, RectangleShape)
            .border(1.dp, palette.borderSubtle, RectangleShape)
            .padding(horizontal = 10.dp, vertical = 8.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.SemiBold),
                color = palette.textMain,
            )
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall,
                color = palette.textMuted,
            )
        }
        Switch(
            checked = checked,
            onCheckedChange = onCheckedChange,
            colors = SwitchDefaults.colors(
                checkedThumbColor = palette.onAccent,
                checkedTrackColor = palette.accentLavender,
                uncheckedTrackColor = palette.btnSecondaryBg,
            ),
        )
    }
}
