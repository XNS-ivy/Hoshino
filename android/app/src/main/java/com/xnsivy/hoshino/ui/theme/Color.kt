package com.xnsivy.hoshino.ui.theme

import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.Color

/**
 * Sakura Pink Sharp Parallelogram palette tokens aligned 1:1 with `Hoshino-Frontend/src/styles/tokens.css`
 * and `designs/android.figcraft` (`Hoshino Tokens` Dark/Light modes).
 */
@Immutable
data class HoshinoThemePalette(
    val isDark: Boolean,
    val bgMain: Color,
    val bgCard: Color,
    val bgCardHover: Color,
    val surfaceInset: Color,
    val primaryPink: Color,
    val primaryRose: Color,
    val accentLavender: Color,
    val textMain: Color,
    val textMuted: Color,
    val textDim: Color,
    val borderSubtle: Color,
    val borderStrong: Color,
    val borderGlow: Color,
    val btnSecondaryBg: Color,
    val btnSecondaryText: Color,
    val onAccent: Color,
    val dotGrid: Color,
    val statusGreen: Color,
    val statusGreenBg: Color,
    val statusAmber: Color,
    val statusAmberBg: Color,
    val statusRed: Color,
    val statusRedBg: Color,
)

object HoshinoPalettes {
    val Dark = HoshinoThemePalette(
        isDark = true,
        bgMain = Color(0xFF09070C),
        bgCard = Color(0xFF140F1B),
        bgCardHover = Color(0xFF1E1629),
        surfaceInset = Color(0x8C09070C),
        primaryPink = Color(0xFFFF6FA5),
        primaryRose = Color(0xFFF43F8E),
        accentLavender = Color(0xFFC084FC),
        textMain = Color(0xFFFDF7FA),
        textMuted = Color(0xFFC4B5C9),
        textDim = Color(0xFF93829B),
        borderSubtle = Color(0x14FFFFFF),
        borderStrong = Color(0x29FFFFFF),
        borderGlow = Color(0x57FF6FA5),
        btnSecondaryBg = Color(0xC7261C34),
        btnSecondaryText = Color(0xFFFDF7FA),
        onAccent = Color(0xFF16050E),
        dotGrid = Color(0x29F472B6),
        statusGreen = Color(0xFF10B981),
        statusGreenBg = Color(0x2410B981),
        statusAmber = Color(0xFFF59E0B),
        statusAmberBg = Color(0x24F59E0B),
        statusRed = Color(0xFFEF4444),
        statusRedBg = Color(0x24EF4444),
    )

    val Light = HoshinoThemePalette(
        isDark = false,
        bgMain = Color(0xFFFFF7FA),
        bgCard = Color(0xFFFFFFFF),
        bgCardHover = Color(0xFFFDF2F8),
        surfaceInset = Color(0xB8FCECF5),
        primaryPink = Color(0xFFC81E69),
        primaryRose = Color(0xFFBE185D),
        accentLavender = Color(0xFF7E22CE),
        textMain = Color(0xFF2D1624),
        textMuted = Color(0xFF6B4C60),
        textDim = Color(0xFF7A586E),
        borderSubtle = Color(0x1F2D1624),
        borderStrong = Color(0x3D2D1624),
        borderGlow = Color(0x6BC81E69),
        btnSecondaryBg = Color(0xFFF6E2ED),
        btnSecondaryText = Color(0xFF2D1624),
        onAccent = Color(0xFFFFFFFF),
        dotGrid = Color(0x38F472B6),
        statusGreen = Color(0xFF059669),
        statusGreenBg = Color(0x1A059669),
        statusAmber = Color(0xFFD97706),
        statusAmberBg = Color(0x1FD97706),
        statusRed = Color(0xFFDC2626),
        statusRedBg = Color(0x1ADC2626),
    )
}
