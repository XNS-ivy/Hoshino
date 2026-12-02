package com.xnsivy.hoshino.ui.theme

import android.app.Activity
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat

private val HoshinoDarkColorScheme = darkColorScheme(
    primary = HoshinoColors.PrimaryCyan,
    onPrimary = HoshinoColors.OnAccentDark,
    primaryContainer = HoshinoColors.BgCardHover,
    onPrimaryContainer = HoshinoColors.PrimaryCyan,
    secondary = HoshinoColors.PrimaryBlue,
    onSecondary = HoshinoColors.OnAccentDark,
    secondaryContainer = HoshinoColors.BgCardHover,
    onSecondaryContainer = HoshinoColors.PrimaryBlue,
    tertiary = HoshinoColors.AccentPurple,
    onTertiary = HoshinoColors.TextMain,
    background = HoshinoColors.BgMain,
    onBackground = HoshinoColors.TextMain,
    surface = HoshinoColors.BgCard,
    onSurface = HoshinoColors.TextMain,
    surfaceVariant = HoshinoColors.BgCardHover,
    onSurfaceVariant = HoshinoColors.TextMuted,
    outline = HoshinoColors.BorderSubtle,
    outlineVariant = HoshinoColors.BorderElevated,
    error = HoshinoColors.StatusRed,
    onError = HoshinoColors.TextMain,
)

@Composable
fun HoshinoTheme(
    content: @Composable () -> Unit,
) {
    val view = LocalView.current
    if (!view.isInEditMode) {
        SideEffect {
            val activity = view.context as? Activity ?: return@SideEffect
            val insetsController = WindowCompat.getInsetsController(activity.window, view)
            insetsController.isAppearanceLightStatusBars = false
            insetsController.isAppearanceLightNavigationBars = false
        }
    }

    MaterialTheme(
        colorScheme = HoshinoDarkColorScheme,
        typography = HoshinoTypography,
        content = content,
    )
}
