---
id: TASK-048
status: solved
tags: [task, solved, frontend, android, modals, ime, mobile]
aliases: [TASK-048, Android Modal & Keyboard Visibility Fix]
created: 2026-12-14
updated: 2026-12-14
---

# ✅ `TASK-048`: Fix Disappearing Modals & IME Viewport Sizing in Android WebView

> **Status**: ✅ Solved
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Scope
- Fix the bug reported on Android WebView where tapping **Add Agent** (`CreateAgentModal`) rendered the dark `.modal-backdrop` and raised Gboard immediately (`autoFocus`), while the modal window itself disappeared completely behind the software keyboard.
- Protect **all 12 `ModalShell`-backed WebUI popups** (`CreateAgentModal`, `DeleteAgentModal`, `AuthModal`, `CookiesModal`, `DatabaseModal`, `CrashlyticsModal`, `AnalyticsModal`, `MigrateAgentModal`, `ChatConsoleModal`, `AgentSettingsModal`, `InGroupCommandModal`, `SenseiDetailModal`) plus mobile `ToastBanner` notifications on narrow/keyboard-shrunk mobile viewports.

## 🧩 Related Modules
- [[Hoshino-Frontend/components/ui/README|Frontend Sharp UI Kit]]
- [[Hoshino-Frontend/components/modals/CreateAgentModal|CreateAgentModal]]
- [[android/ui/README|Android Compose UI]]
- [[memory/02_TOOLCHAIN_CI_AND_GOTCHAS|Memory 02 — Toolchain & Gotchas]]

## 🛠️ Implemented Changes
1. **Android Compose IME Resizing ([HoshinoAppShell.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/HoshinoAppShell.kt))**:
   - Added `.consumeWindowInsets(innerPadding).imePadding()` on the `Scaffold` content container so opening Android's soft keyboard resizes `WebConsoleScreen`'s `WebView` above Gboard instead of letting Gboard overlap the bottom ~42% of the `WebView` behind Material 3 `Scaffold`'s `bottomBar`.
2. **Interactive Web Viewport ([index.html](../../../Hoshino-Frontend/index.html))**:
   - Updated `<meta name="viewport">` with `interactive-widget=resizes-content` so Chromium / Android WebView updates CSS `100dvh` and `position: fixed; inset: 0;` layout bounds synchronously when the keyboard opens.
3. **Portal Rendering, `100%` Backdrop Bounds & Safe Mobile Centering ([ModalShell.tsx](../../../Hoshino-Frontend/src/components/ui/ModalShell.tsx), [sharp.css](../../../Hoshino-Frontend/src/styles/sharp.css), [modals.css](../../../Hoshino-Frontend/src/styles/modals.css))**:
   - Portaled `.modal-backdrop` directly to `document.body` (`createPortal`) to escape `.hoshino-page` (`overflow-x: clip`) stacking contexts.
   - Replaced all `dvh` sizing (`92dvh`, `calc(100dvh - 24px)`) on `.modal-window` and `.modal-window--full` with `100%` of `.modal-backdrop`'s fixed `inset: 0` height (`min(92vh, 100%)` / `min(88vh, 100%)` desktop, `100%` mobile) because embedded Android `WebView` (`AndroidView`) can evaluate `100dvh` to `0px`, collapsing `.modal-window` (`overflow: hidden`) to zero height behind `.modal-backdrop`.
   - Disabled `backdrop-filter` / `-webkit-backdrop-filter` on mobile `.modal-backdrop` (`<= 768px`) to prevent Chromium Android WebView compositor/scroll glitches over `overflow-y: auto` fixed overlays.
   - Replaced mobile `.modal-backdrop { align-items: flex-end }` with viewport-safe centered layout (`padding: 12px`, `display: flex; flex-direction: column; align-items: center; overflow-y: auto;`, `.modal-window { margin: auto 0; max-height: 100%; }`, `.modal-window__body { min-height: 0; }`, `flex-shrink: 0` header/footer) and bounded mobile `.toast-banner` (`left: 12px; right: 12px; bottom: 12px`).
4. **No Unsolicited Keyboard Popup ([CreateAgentModal.tsx](../../../Hoshino-Frontend/src/components/modals/CreateAgentModal.tsx))**:
   - Removed `autoFocus` on `#create-agent-name` so operators see the entire dialog cleanly before tapping the text field.

## ✅ Verification
- `Hoshino-Frontend`: `bun run typecheck` (`0` errors), `bun run lint` (`0` warnings/errors), `bun run build` (`vite build` succeeded).
- `android/`: Windows host has no local `gradle`/JDK; validated Kotlin Compose imports statically and queued full compilation/APK rebuild via GitHub Actions (`Android CI` & `release-android-ota.yml`).
