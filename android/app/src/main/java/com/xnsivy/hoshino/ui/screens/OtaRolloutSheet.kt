package com.xnsivy.hoshino.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Restore
import androidx.compose.material.icons.rounded.WarningAmber
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.RectangleShape
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.xnsivy.hoshino.container.OtaPhase
import com.xnsivy.hoshino.container.OtaState
import com.xnsivy.hoshino.ui.components.HoshinoEyebrowTag
import com.xnsivy.hoshino.ui.components.HoshinoSecondaryButton
import com.xnsivy.hoshino.ui.components.HoshinoSharpCard
import com.xnsivy.hoshino.ui.theme.HoshinoMonoTypography
import com.xnsivy.hoshino.ui.theme.LocalHoshinoPalette

private val ROLLOUT_STEPS = listOf(
    "1. Fetch Layer-2 OTA Archive",
    "2. Verify Streaming SHA-256",
    "3. Extract to Inactive Slot",
    "4. Atomic Pointer Swap & Reboot",
    "5. /api/system/version Probe (120s)",
)

/**
 * SEC-AND-08 Atomic Slot A/B Rollout Progress & Auto-Rollback Sheet.
 */
@Composable
fun OtaRolloutSheet(
    ota: OtaState,
    onDismiss: () -> Unit,
    onRollback: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val palette = LocalHoshinoPalette.current
    val canDismiss = ota.phase in setOf(
        OtaPhase.IDLE,
        OtaPhase.ROLLED_BACK,
        OtaPhase.ERROR,
        OtaPhase.APK_UPGRADE_REQUIRED,
    )

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(palette.bgMain.copy(alpha = 0.86f))
            .padding(20.dp),
        contentAlignment = Alignment.Center,
    ) {
        HoshinoSharpCard(
            highlightAccent = when (ota.phase) {
                OtaPhase.ROLLED_BACK, OtaPhase.ERROR, OtaPhase.APK_UPGRADE_REQUIRED -> palette.statusAmber
                OtaPhase.IDLE -> palette.statusGreen
                else -> palette.primaryPink
            },
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    HoshinoEyebrowTag("SEC-AND-08 // ATOMIC OTA ROLLOUT")
                    Text(
                        text = ota.latestManifest?.let { "Bundle v${it.bundleVersion}" } ?: "OTA Rollout",
                        style = MaterialTheme.typography.titleLarge,
                        color = palette.textMain,
                    )
                }
                if (canDismiss) {
                    IconButton(onClick = onDismiss) {
                        Icon(
                            imageVector = Icons.Rounded.Close,
                            contentDescription = "Close rollout sheet",
                            tint = palette.textMain,
                        )
                    }
                }
            }

            LinearProgressIndicator(
                progress = { (ota.progressPercent / 100f).coerceIn(0f, 1f) },
                modifier = Modifier.fillMaxWidth(),
                color = when (ota.phase) {
                    OtaPhase.ROLLED_BACK, OtaPhase.ERROR -> palette.statusRed
                    OtaPhase.IDLE -> palette.statusGreen
                    else -> palette.primaryPink
                },
                trackColor = palette.surfaceInset,
            )

            Text(
                text = ota.statusMessage,
                style = MaterialTheme.typography.bodyMedium,
                color = palette.textMain,
            )

            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                ROLLOUT_STEPS.forEachIndexed { idx, title ->
                    val stepNumber = idx + 1
                    val completed = ota.phase == OtaPhase.IDLE || ota.stepIndex > stepNumber
                    val active = ota.phase != OtaPhase.IDLE && ota.stepIndex == stepNumber
                    val accent = when {
                        completed -> palette.statusGreen
                        active -> palette.primaryPink
                        else -> palette.textDim
                    }
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(palette.surfaceInset, RectangleShape)
                            .border(1.dp, if (active) accent else palette.borderSubtle, RectangleShape)
                            .padding(horizontal = 10.dp, vertical = 7.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            text = title,
                            style = HoshinoMonoTypography.copy(
                                fontWeight = if (active) FontWeight.Bold else FontWeight.Normal,
                            ),
                            color = accent,
                        )
                        if (completed) {
                            Icon(
                                imageVector = Icons.Rounded.CheckCircle,
                                contentDescription = null,
                                tint = palette.statusGreen,
                                modifier = Modifier.size(15.dp),
                            )
                        } else if (active && ota.phase == OtaPhase.ERROR) {
                            Icon(
                                imageVector = Icons.Rounded.WarningAmber,
                                contentDescription = null,
                                tint = palette.statusRed,
                                modifier = Modifier.size(15.dp),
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
                    onClick = onRollback,
                    accentColor = palette.statusAmber,
                    modifier = Modifier.weight(1f),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 8.dp),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Restore,
                        contentDescription = null,
                        modifier = Modifier.size(15.dp),
                    )
                    Text("Force Rollback", style = MaterialTheme.typography.labelLarge)
                }
                if (canDismiss) {
                    HoshinoSecondaryButton(
                        onClick = onDismiss,
                        accentColor = palette.primaryPink,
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
