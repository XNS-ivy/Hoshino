---
tags: [moc, android, ui, jetpack-compose, theme]
aliases: [Android Compose UI]
updated: 2026-12-02
---

# 🎨 `ui/` Package — Dark-Glassmorphism Jetpack Compose Shell

> [!NOTE]
> Implements Hoshino's native Android UI under [ui/](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/) using Jetpack Compose + Material 3 (`compose-bom:2025.04.00`) styled after [[Hoshino-Frontend/README|Hoshino Frontend]] CSS tokens.

---

## 📁 Component & Screen Map

| File | Direct Source Link | Scope & Key Composables |
| :--- | :--- | :--- |
| Theme Colors | [Color.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/theme/Color.kt) | `HoshinoColors`: `BgMain` (`#07090E`), `BgCard` (`#0F1420`), `BgCardHover` (`#161D2F`), `PrimaryCyan` (`#00F2FE`), `PrimaryBlue` (`#4FACFE`), `AccentPurple` (`#8B5CF6`), semantic status green/amber/red |
| Theme Typography | [Type.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/theme/Type.kt) | `HoshinoTypography` + `HoshinoMonoTypography` (`FontFamily.Monospace` for logs, URLs, and PIDs) |
| M3 Theme Wrapper | [Theme.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/theme/Theme.kt) | `HoshinoDarkColorScheme` + `HoshinoTheme(content)` configuring dark status/nav bar appearance via `WindowCompat.getInsetsController` |
| Reusable Glass UI | [GlassComponents.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/components/GlassComponents.kt) | `HoshinoGlassCard`, `HoshinoStatusPill`, `HoshinoGradientButton`, `HoshinoSecondaryButton` |
| Navigation Shell | [HoshinoAppShell.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/HoshinoAppShell.kt) | Collects `HoshinoContainerManager.state.collectAsStateWithLifecycle()`, renders gradient top bar (`HoshinoStatusPill`), 3-tab `NavigationBar` (`Container`, `Web Console`, `Logs` with error badge count), and active tab screen |
| Container Control Tab | [ContainerScreen.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/screens/ContainerScreen.kt) | Live uptime ticker, PID/API health metrics, Start/Retry/Restart/Stop actions, `LOCAL_CONTAINER` vs `REMOTE_HOST` mode switcher, port/URL editor, `WakeLock` switch, and sandbox payload readiness checklist |
| Web Console Tab | [WebConsoleScreen.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/screens/WebConsoleScreen.kt) | Embedded `AndroidView` `WebView` with JS/DOMStorage/WebSockets (with `allowFileAccess`/`allowContentAccess` disabled), `BackHandler`, [[android/bridge/HoshinoWebBridge\|HoshinoWebBridge]] (`window.HoshinoAndroid`), console log forwarding, loading progress indicator, and dark offline recovery card |
| Container Logs Tab | [ContainerLogsScreen.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/screens/ContainerLogsScreen.kt) | Auto-scrolling `LazyColumn` of monospace runtime entries with severity filter pills (`ALL`, `INFO`, `STDOUT`, `WARN`, `ERROR`), copy-all-to-clipboard, and clear actions |
