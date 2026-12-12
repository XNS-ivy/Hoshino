package com.xnsivy.hoshino.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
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
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.Build
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Restore
import androidx.compose.material.icons.rounded.SwapHoriz
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.RectangleShape
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.xnsivy.hoshino.container.ContainerState
import com.xnsivy.hoshino.llm.OfflineTriageReport
import com.xnsivy.hoshino.llm.TriageRemediationAction
import com.xnsivy.hoshino.ui.components.HoshinoEyebrowTag
import com.xnsivy.hoshino.ui.components.HoshinoGradientButton
import com.xnsivy.hoshino.ui.components.HoshinoSecondaryButton
import com.xnsivy.hoshino.ui.components.HoshinoSharpCard
import com.xnsivy.hoshino.ui.components.HoshinoSharpTag
import com.xnsivy.hoshino.ui.theme.HoshinoMonoTypography
import com.xnsivy.hoshino.ui.theme.LocalHoshinoPalette

/**
 * Modal diagnostic sheet (`SEC-AND-05` in `designs/android.figcraft`) surfacing deterministic +
 * optional local GGUF offline root-cause diagnosis and 1-tap remediation actions.
 */
@Composable
fun LocalLogTriageSheet(
    state: ContainerState,
    report: OfflineTriageReport?,
    analyzing: Boolean,
    onReRunAnalysis: () -> Unit,
    onExecuteAction: (TriageRemediationAction) -> Unit,
    onDismiss: () -> Unit,
) {
    val palette = LocalHoshinoPalette.current
    val backdropColor = Color(0xBF050408)

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(backdropColor)
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null,
                onClick = onDismiss,
            )
            .padding(18.dp),
        contentAlignment = Alignment.Center,
    ) {
        HoshinoSharpCard(
            highlightAccent = palette.accentLavender,
            modifier = Modifier
                .fillMaxWidth()
                .clickable(
                    interactionSource = remember { MutableInteractionSource() },
                    indication = null,
                    onClick = {},
                ),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        HoshinoEyebrowTag("SEC-AND-05 // OFFLINE LOG TRIAGE", palette.accentLavender)
                        Text(
                            text = report?.title ?: "Inspecting Container Logs...",
                            style = MaterialTheme.typography.titleLarge,
                            color = palette.textMain,
                        )
                    }
                    IconButton(onClick = onDismiss, modifier = Modifier.size(32.dp)) {
                        Icon(
                            imageVector = Icons.Rounded.Close,
                            contentDescription = "Close",
                            tint = palette.textMuted,
                        )
                    }
                }

                if (analyzing) {
                    LinearProgressIndicator(
                        color = palette.accentLavender,
                        trackColor = palette.surfaceInset,
                        strokeCap = StrokeCap.Square,
                        modifier = Modifier.fillMaxWidth(),
                    )
                    Text(
                        text = "Running offline signature scan & local GGUF analysis...",
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.textMuted,
                    )
                }

                if (report != null) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        HoshinoSharpTag(
                            text = report.code,
                            textColor = if (report.code == "HEALTH_CHECK_OK") palette.statusGreen else palette.statusAmber,
                            borderColor = if (report.code == "HEALTH_CHECK_OK") palette.statusGreen else palette.statusAmber,
                        )
                        HoshinoSharpTag(
                            text = if (report.usedLocalLlm) {
                                "LOCAL GGUF (${report.llmModelName.orEmpty()})"
                            } else {
                                "DETERMINISTIC ENGINE"
                            },
                            textColor = palette.accentLavender,
                            borderColor = palette.accentLavender,
                        )
                    }

                    Text(
                        text = report.summary,
                        style = MaterialTheme.typography.bodyMedium,
                        color = palette.textMain,
                    )

                    if (report.matchedEvidence.isNotEmpty()) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(palette.surfaceInset, RectangleShape)
                                .border(1.dp, palette.borderSubtle, RectangleShape)
                                .padding(10.dp),
                            verticalArrangement = Arrangement.spacedBy(4.dp),
                        ) {
                            Text(
                                text = "MATCHED LOG EVIDENCE",
                                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                color = palette.textMuted,
                            )
                            report.matchedEvidence.forEach { line ->
                                Text(
                                    text = line,
                                    style = HoshinoMonoTypography,
                                    color = palette.statusAmber,
                                )
                            }
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        HoshinoGradientButton(
                            onClick = { onExecuteAction(report.recommendedAction) },
                            modifier = Modifier.weight(1f),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 10.dp),
                        ) {
                            Icon(
                                imageVector = actionIcon(report.recommendedAction),
                                contentDescription = null,
                                modifier = Modifier.size(16.dp),
                            )
                            Text(
                                text = actionLabel(report.recommendedAction, state.config.backendPort),
                                style = MaterialTheme.typography.labelLarge,
                            )
                        }

                        if (report.secondaryAction != null) {
                            HoshinoSecondaryButton(
                                onClick = { onExecuteAction(report.secondaryAction) },
                                accentColor = palette.primaryPink,
                                modifier = Modifier.weight(1f),
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 10.dp),
                            ) {
                                Text(
                                    text = actionLabel(report.secondaryAction, state.config.backendPort),
                                    style = MaterialTheme.typography.labelLarge,
                                )
                            }
                        }
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    HoshinoSecondaryButton(
                        onClick = onReRunAnalysis,
                        enabled = !analyzing,
                        accentColor = palette.accentLavender,
                        modifier = Modifier.weight(1f),
                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 8.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.AutoAwesome,
                            contentDescription = null,
                            modifier = Modifier.size(15.dp),
                        )
                        Text("Re-Run Triage", style = MaterialTheme.typography.labelLarge)
                    }
                    HoshinoSecondaryButton(
                        onClick = onDismiss,
                        accentColor = palette.textMuted,
                        modifier = Modifier.weight(1f),
                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 8.dp),
                    ) {
                        Text("Close", style = MaterialTheme.typography.labelLarge)
                    }
                }
            }
        }
    }
}

private fun actionIcon(action: TriageRemediationAction) = when (action) {
    TriageRemediationAction.SWITCH_PORT -> Icons.Rounded.SwapHoriz
    TriageRemediationAction.ROLLBACK_SLOT -> Icons.Rounded.Restore
    TriageRemediationAction.FORCE_CLEAN_RESTART,
    TriageRemediationAction.UNLOAD_LLM_AND_RESTART,
    -> Icons.Rounded.Refresh
    TriageRemediationAction.OPEN_OTA_HUB -> Icons.Rounded.Build
}

private fun actionLabel(action: TriageRemediationAction, backendPort: Int): String = when (action) {
    TriageRemediationAction.SWITCH_PORT -> "Switch Port ${backendPort + 2}"
    TriageRemediationAction.FORCE_CLEAN_RESTART -> "Clean & Restart"
    TriageRemediationAction.ROLLBACK_SLOT -> "Rollback Slot"
    TriageRemediationAction.UNLOAD_LLM_AND_RESTART -> "Unload AI & Restart"
    TriageRemediationAction.OPEN_OTA_HUB -> "Open OTA & AI"
}
