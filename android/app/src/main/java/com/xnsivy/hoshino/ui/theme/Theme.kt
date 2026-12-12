package com.xnsivy.hoshino.ui.theme

import android.app.Activity
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat

val LocalHoshinoPalette = staticCompositionLocalOf { HoshinoPalettes.Dark }

private fun buildColorScheme(palette: HoshinoThemePalette) = if (palette.isDark) {
    darkColorScheme(
        primary = palette.primaryPink,
        onPrimary = palette.onAccent,
        primaryContainer = palette.bgCardHover,
        onPrimaryContainer = palette.primaryPink,
        secondary = palette.primaryRose,
        onSecondary = palette.onAccent,
        secondaryContainer = palette.btnSecondaryBg,
        onSecondaryContainer = palette.textMain,
        tertiary = palette.accentLavender,
        onTertiary = palette.textMain,
        background = palette.bgMain,
        onBackground = palette.textMain,
        surface = palette.bgCard,
        onSurface = palette.textMain,
        surfaceVariant = palette.bgCardHover,
        onSurfaceVariant = palette.textMuted,
        outline = palette.borderSubtle,
        outlineVariant = palette.borderStrong,
        error = palette.statusRed,
        onError = palette.textMain,
    )
} else {
    lightColorScheme(
        primary = palette.primaryPink,
        onPrimary = palette.onAccent,
        primaryContainer = palette.btnSecondaryBg,
        onPrimaryContainer = palette.primaryPink,
        secondary = palette.primaryRose,
        onSecondary = palette.onAccent,
        secondaryContainer = palette.btnSecondaryBg,
        onSecondaryContainer = palette.textMain,
        tertiary = palette.accentLavender,
        onTertiary = palette.onAccent,
        background = palette.bgMain,
        onBackground = palette.textMain,
        surface = palette.bgCard,
        onSurface = palette.textMain,
        surfaceVariant = palette.bgCardHover,
        onSurfaceVariant = palette.textMuted,
        outline = palette.borderSubtle,
        outlineVariant = palette.borderStrong,
        error = palette.statusRed,
        onError = palette.onAccent,
    )
}

@Composable
fun HoshinoTheme(
    darkTheme: Boolean = true,
    content: @Composable () -> Unit,
) {
    val palette = if (darkTheme) HoshinoPalettes.Dark else HoshinoPalettes.Light
    val colorScheme = buildColorScheme(palette)

    val view = LocalView.current
    if (!view.isInEditMode) {
        SideEffect {
            val activity = view.context as? Activity ?: return@SideEffect
            val insetsController = WindowCompat.getInsetsController(activity.window, view)
            insetsController.isAppearanceLightStatusBars = !darkTheme
            insetsController.isAppearanceLightNavigationBars = !darkTheme
        }
    }

    CompositionLocalProvider(LocalHoshinoPalette provides palette) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = HoshinoTypography,
            content = content,
        )
    }
}
