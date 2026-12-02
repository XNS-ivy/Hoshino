package com.xnsivy.hoshino.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.xnsivy.hoshino.container.ContainerStatus
import com.xnsivy.hoshino.ui.theme.HoshinoColors

@Composable
fun HoshinoGlassCard(
    modifier: Modifier = Modifier,
    highlighted: Boolean = false,
    contentPadding: PaddingValues = PaddingValues(16.dp),
    content: @Composable ColumnScope.() -> Unit,
) {
    val shape = RoundedCornerShape(16.dp)
    val borderColor = if (highlighted) HoshinoColors.BorderCyanGlow else HoshinoColors.BorderSubtle

    Surface(
        modifier = modifier
            .fillMaxWidth()
            .border(width = 1.dp, color = borderColor, shape = shape),
        shape = shape,
        color = HoshinoColors.BgCard,
    ) {
        Column(
            modifier = Modifier
                .background(
                    brush = Brush.verticalGradient(
                        colors = listOf(
                            Color(0x0DFFFFFF),
                            Color.Transparent,
                        ),
                    ),
                )
                .padding(contentPadding),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            content = content,
        )
    }
}

@Composable
fun HoshinoStatusPill(
    status: ContainerStatus,
    modifier: Modifier = Modifier,
) {
    val (label, accentColor) = when (status) {
        ContainerStatus.RUNNING -> "RUNNING" to HoshinoColors.StatusGreen
        ContainerStatus.INITIALIZING -> "BOOTING" to HoshinoColors.StatusAmber
        ContainerStatus.ERROR -> "DEGRADED" to HoshinoColors.StatusRed
        ContainerStatus.STOPPED -> "STOPPED" to HoshinoColors.TextMuted
    }

    Row(
        modifier = modifier
            .clip(CircleShape)
            .background(accentColor.copy(alpha = 0.14f))
            .border(1.dp, accentColor.copy(alpha = 0.35f), CircleShape)
            .padding(horizontal = 10.dp, vertical = 5.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Box(
            modifier = Modifier
                .size(7.dp)
                .clip(CircleShape)
                .background(accentColor),
        )
        Text(
            text = label,
            style = MaterialTheme.typography.labelMedium,
            color = accentColor,
            fontWeight = FontWeight.Bold,
        )
    }
}

@Composable
fun HoshinoGradientButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    content: @Composable RowScope.() -> Unit,
) {
    val gradient = if (enabled) {
        Brush.linearGradient(
            colors = listOf(
                HoshinoColors.PrimaryCyan,
                HoshinoColors.PrimaryBlue,
            ),
        )
    } else {
        Brush.linearGradient(
            colors = listOf(
                HoshinoColors.BgCardHover,
                HoshinoColors.BgCardHover,
            ),
        )
    }

    Button(
        onClick = onClick,
        enabled = enabled,
        modifier = modifier,
        shape = RoundedCornerShape(12.dp),
        colors = ButtonDefaults.buttonColors(
            containerColor = Color.Transparent,
            contentColor = HoshinoColors.OnAccentDark,
            disabledContainerColor = Color.Transparent,
            disabledContentColor = HoshinoColors.TextDim,
        ),
        contentPadding = PaddingValues(0.dp),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(brush = gradient, shape = RoundedCornerShape(12.dp))
                .padding(horizontal = 14.dp, vertical = 11.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
            verticalAlignment = Alignment.CenterVertically,
            content = content,
        )
    }
}

@Composable
fun HoshinoSecondaryButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    accentColor: Color = HoshinoColors.TextMain,
    content: @Composable RowScope.() -> Unit,
) {
    OutlinedButton(
        onClick = onClick,
        enabled = enabled,
        modifier = modifier,
        shape = RoundedCornerShape(12.dp),
        border = BorderStroke(
            width = 1.dp,
            color = if (enabled) accentColor.copy(alpha = 0.35f) else HoshinoColors.BorderSubtle,
        ),
        colors = ButtonDefaults.outlinedButtonColors(
            containerColor = accentColor.copy(alpha = 0.08f),
            contentColor = accentColor,
            disabledContentColor = HoshinoColors.TextDim,
        ),
        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 11.dp),
        content = content,
    )
}
