package com.xnsivy.hoshino.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.GenericShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.RectangleShape
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.xnsivy.hoshino.container.ContainerStatus
import com.xnsivy.hoshino.ui.theme.LocalHoshinoPalette

/**
 * Geometric slanted parallelogram polygon (`0dp` corners with sharp diagonal slant) matching `sharp.css`.
 */
fun hoshinoParallelogramShape(slantDp: Dp = 10.dp): Shape = GenericShape { size, _ ->
    val s = (slantDp.value * (size.height / 40f).coerceAtLeast(1f)).coerceAtMost(size.width * 0.25f)
    moveTo(s, 0f)
    lineTo(size.width, 0f)
    lineTo(size.width - s, size.height)
    lineTo(0f, size.height)
    close()
}

/**
 * 24dp blueprint technical coordinate background grid synced cleanly to `HoshinoPalettes`.
 */
@Composable
fun HoshinoBlueprintBackground(
    modifier: Modifier = Modifier,
) {
    val palette = LocalHoshinoPalette.current
    Canvas(modifier = modifier.fillMaxSize()) {
        val pitchPx = 24.dp.toPx()
        var x = 0f
        while (x <= size.width) {
            drawLine(
                color = palette.dotGrid,
                start = Offset(x, 0f),
                end = Offset(x, size.height),
                strokeWidth = 1f,
            )
            x += pitchPx
        }
        var y = 0f
        while (y <= size.height) {
            drawLine(
                color = palette.dotGrid,
                start = Offset(0f, y),
                end = Offset(size.width, y),
                strokeWidth = 1f,
            )
            y += pitchPx
        }
    }
}

/**
 * Sharp `0dp` technical card container matching `.sharp-card` with optional left pink signal stripe.
 */
@Composable
fun HoshinoSharpCard(
    modifier: Modifier = Modifier,
    highlightAccent: Color? = null,
    contentPadding: Dp = 16.dp,
    content: @Composable ColumnScope.() -> Unit,
) {
    val palette = LocalHoshinoPalette.current
    val accentStripeModifier = if (highlightAccent != null) {
        Modifier.drawBehind {
            drawRect(
                color = highlightAccent,
                topLeft = Offset.Zero,
                size = Size(3.dp.toPx(), size.height),
            )
        }
    } else {
        Modifier
    }

    Column(
        modifier = modifier
            .fillMaxWidth()
            .background(palette.bgCard, RectangleShape)
            .border(
                width = 1.dp,
                color = if (highlightAccent != null) highlightAccent.copy(alpha = 0.55f) else palette.borderSubtle,
                shape = RectangleShape,
            )
            .then(accentStripeModifier)
            .padding(
                start = if (highlightAccent != null) contentPadding + 3.dp else contentPadding,
                top = contentPadding,
                end = contentPadding,
                bottom = contentPadding,
            ),
        verticalArrangement = Arrangement.spacedBy(10.dp),
        content = content,
    )
}

/**
 * Monospace technical eyebrow label (`SEC-XX // ...`).
 */
@Composable
fun HoshinoEyebrowTag(
    text: String,
    accentColor: Color? = null,
    modifier: Modifier = Modifier,
) {
    val palette = LocalHoshinoPalette.current
    Text(
        text = text.uppercase(),
        style = MaterialTheme.typography.labelSmall.copy(
            letterSpacing = 1.1.sp,
            fontWeight = FontWeight.Bold,
        ),
        color = accentColor ?: palette.primaryPink,
        modifier = modifier,
    )
}

/**
 * Slanted parallelogram tag chip (`0dp` corners) for status, versions, and model IDs.
 */
@Composable
fun HoshinoSharpTag(
    text: String,
    textColor: Color? = null,
    borderColor: Color? = null,
    backgroundColor: Color? = null,
    modifier: Modifier = Modifier,
) {
    val palette = LocalHoshinoPalette.current
    val shape = hoshinoParallelogramShape(7.dp)
    Box(
        modifier = modifier
            .clip(shape)
            .background(backgroundColor ?: palette.surfaceInset, shape)
            .border(1.dp, borderColor ?: palette.borderStrong, shape)
            .padding(horizontal = 12.dp, vertical = 4.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            text = text,
            style = MaterialTheme.typography.labelSmall,
            color = textColor ?: palette.textMuted,
        )
    }
}

@Composable
fun HoshinoStatusPill(
    status: ContainerStatus,
    modifier: Modifier = Modifier,
) {
    val palette = LocalHoshinoPalette.current
    val (label, dotColor, bgColor) = when (status) {
        ContainerStatus.RUNNING -> Triple("ONLINE", palette.statusGreen, palette.statusGreenBg)
        ContainerStatus.INITIALIZING -> Triple("BOOTING", palette.statusAmber, palette.statusAmberBg)
        ContainerStatus.ERROR -> Triple("ERROR", palette.statusRed, palette.statusRedBg)
        ContainerStatus.STOPPED -> Triple("STOPPED", palette.textMuted, palette.btnSecondaryBg)
    }

    val shape = hoshinoParallelogramShape(8.dp)
    Row(
        modifier = modifier
            .clip(shape)
            .background(bgColor, shape)
            .border(1.dp, dotColor.copy(alpha = 0.5f), shape)
            .padding(horizontal = 12.dp, vertical = 5.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Box(
            modifier = Modifier
                .size(7.dp)
                .clip(RoundedCornerShape(50))
                .background(dotColor),
        )
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
            color = dotColor,
        )
    }
}

@Composable
fun HoshinoGradientButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    contentPadding: PaddingValues = PaddingValues(horizontal = 16.dp, vertical = 10.dp),
    content: @Composable RowScope.() -> Unit,
) {
    val palette = LocalHoshinoPalette.current
    val shape = hoshinoParallelogramShape(9.dp)
    val gradient = Brush.linearGradient(
        colors = if (enabled) {
            listOf(palette.primaryPink, palette.primaryRose)
        } else {
            listOf(palette.btnSecondaryBg, palette.btnSecondaryBg)
        },
    )

    Surface(
        onClick = onClick,
        enabled = enabled,
        color = Color.Transparent,
        shape = shape,
        modifier = modifier
            .defaultMinSize(minHeight = 40.dp)
            .clip(shape)
            .background(gradient, shape),
    ) {
        Row(
            modifier = Modifier.padding(contentPadding),
            horizontalArrangement = Arrangement.spacedBy(7.dp, Alignment.CenterHorizontally),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            CompositionLocalProvider(
                LocalContentColor provides if (enabled) palette.onAccent else palette.textDim,
            ) {
                content()
            }
        }
    }
}

@Composable
fun HoshinoSecondaryButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    accentColor: Color? = null,
    contentPadding: PaddingValues = PaddingValues(horizontal = 14.dp, vertical = 10.dp),
    content: @Composable RowScope.() -> Unit,
) {
    val palette = LocalHoshinoPalette.current
    val resolvedAccent = accentColor ?: palette.primaryPink
    val shape = hoshinoParallelogramShape(9.dp)

    Surface(
        onClick = onClick,
        enabled = enabled,
        color = palette.btnSecondaryBg,
        contentColor = if (enabled) resolvedAccent else palette.textDim,
        shape = shape,
        modifier = modifier
            .defaultMinSize(minHeight = 40.dp)
            .clip(shape)
            .border(
                width = 1.dp,
                color = if (enabled) resolvedAccent.copy(alpha = 0.55f) else palette.borderSubtle,
                shape = shape,
            ),
    ) {
        Row(
            modifier = Modifier.padding(contentPadding),
            horizontalArrangement = Arrangement.spacedBy(7.dp, Alignment.CenterHorizontally),
            verticalAlignment = Alignment.CenterVertically,
            content = content,
        )
    }
}

@Composable
fun HoshinoThemeToggleButton(
    isDark: Boolean,
    onToggle: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val palette = LocalHoshinoPalette.current
    val shape = hoshinoParallelogramShape(7.dp)
    Box(
        modifier = modifier
            .clip(shape)
            .background(palette.btnSecondaryBg, shape)
            .border(1.dp, palette.borderStrong, shape)
            .clickable(onClick = onToggle)
            .padding(horizontal = 10.dp, vertical = 6.dp),
        contentAlignment = Alignment.Center,
    ) {
        Icon(
            imageVector = if (isDark) Icons.Rounded.LightMode else Icons.Rounded.DarkMode,
            contentDescription = if (isDark) "Switch to Light theme" else "Switch to Dark theme",
            tint = palette.primaryPink,
            modifier = Modifier.size(16.dp),
        )
    }
}
