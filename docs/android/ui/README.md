---
tags: [android, ui, compose, sharp-parallelogram, sakura-pink]
aliases: [Android Compose UI, HoshinoAppShell, SharpComponents]
updated: 2026-12-14
---

# 🎨 `ui/` — Sakura Pink Sharp Parallelogram Compose UI

> **Design Source**: [designs/android.figcraft](../../../designs/android.figcraft)
> **Source Folder**: [ui/](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/) · **Parent MOC**: [[android/README|Hoshino Android MOC]]

## Design Parity & Theme System
Implements Hoshino's **Sakura Pink Sharp Parallelogram System** matching `Hoshino-Frontend/src/styles/tokens.css` & `sharp.css` (`0dp` corners, slanted `10dp` parallelograms, `24px` blueprint grid overlay, Dark & Light `[data-theme]` switching via [[android/container/ContainerState|ThemeMode]]):
- [Color.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/theme/Color.kt): `HoshinoThemePalette` & `HoshinoPalettes` defining Dark (`#09070C` bg, `#F472B6` Sakura Pink, `#A855F7` Sakura Lavender) and Light palettes.
- [Theme.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/theme/Theme.kt): `buildColorScheme()` & `HoshinoTheme` composable binding Material 3 colors + custom palette tokens.
- [Type.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/theme/Type.kt): `Outfit` / display & `JetBrains Mono` telemetry typography scales.
- [SharpComponents.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/components/SharpComponents.kt): `hoshinoParallelogramShape`, `HoshinoBlueprintBackground`, `HoshinoSharpCard`, `HoshinoEyebrowTag`, `HoshinoSharpTag`, `HoshinoStatusPill`, `HoshinoGradientButton`, `HoshinoSecondaryButton`, and `HoshinoThemeToggleButton` *(replaced legacy `GlassComponents.kt`)*.

## Navigation Shell & Screens
- [HoshinoAppShell.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/HoshinoAppShell.kt): Persistent 4-tab bottom/rail navigation (`HoshinoTab`: `Runtime`, `Console`, `Logs`, `OTA & AI`), shared theme switcher, IME-aware `consumeWindowInsets(innerPadding).imePadding()` body sizing, and active container/slot indicator.
- [ContainerScreen.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/screens/ContainerScreen.kt): Self-hosted container supervisor controls (`Start`/`Stop`/`Restart`), `MetricBox` uptime/slot telemetry, and `PayloadRow` disk/PGData readiness cards.
- [WebConsoleScreen.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/screens/WebConsoleScreen.kt): Embedded WebView hosting Hoshino WebUI with [[android/bridge/HoshinoWebBridge|HoshinoWebBridge]] (`window.HoshinoAndroid`) and offline fallback controls.
- [ContainerLogsScreen.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/screens/ContainerLogsScreen.kt): Live `:container` log inspector with severity filter (`LogFilterChip`), clipboard copy/clear, and **Diagnose AI** launcher backed by [[android/llm/OfflineLogTriageAnalyzer|OfflineLogTriageAnalyzer]].
- [LocalLogTriageSheet.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/screens/LocalLogTriageSheet.kt): `SEC-AND-05` offline root-cause diagnosis overlay showing deterministic vs local GGUF engine badge, matched log evidence, and 1-tap remediation actions (`Switch Port`, `Clean & Restart`, `Rollback Slot`, `Unload AI & Restart`, `Open OTA & AI`).
- [OtaAndAiScreen.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/screens/OtaAndAiScreen.kt): Layer-2 Slot A/B rollout console (`SlotStatusTile`), GitHub release triggers, device RAM warning banner, loopback `:8081` server controls, Qwen2.5 GGUF preset downloader/loader/deleter (`ModelPresetRow`), and Privacy Small LLM feature toggles (`AiToggleRow`).
- [OtaRolloutSheet.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/screens/OtaRolloutSheet.kt): Modal sheet displaying 5-step OTA staging, SHA-256 verification, and 30s health watchdog countdown progress.
