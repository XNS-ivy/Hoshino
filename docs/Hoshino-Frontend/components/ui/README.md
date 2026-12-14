---
tags: [memory, frontend, components, ui, design-system, moc]
aliases: [Frontend UI Kit MOC, Sharp Parallelogram Kit]
updated: 2026-12-14
---

# 🔷 Frontend Sharp UI Kit (`src/components/ui/`)

> **Source Directory**: [Hoshino-Frontend/src/components/ui](../../../../Hoshino-Frontend/src/components/ui/)
> **Parent Index**: [[Hoshino-Frontend/components/README|Components MOC]] · **Styles**: [sharp.css](../../../../Hoshino-Frontend/src/styles/sharp.css)

Shared design-system primitives implementing Sharp Parallelogram geometry (`0px` radii and `clip-path` cuts across both Dark and Light `[data-theme]` modes), Blueprint VFX, semantic pills, shared modal stacking, and Dark/Light controls (`Oxlint`-clean single-component-per-`.tsx` layout):

| File | Responsibility | Source |
| :--- | :--- | :--- |
| `uiTypes.ts` | Shared types (`SharpButtonVariant`, `SharpTabOption`, `SemanticStatus`) and status pill helpers | [uiTypes.ts](../../../../Hoshino-Frontend/src/components/ui/uiTypes.ts) |
| `modalStack.ts` | Global stacked modal token tracker isolating top-most `Escape` handling & scroll lock | [modalStack.ts](../../../../Hoshino-Frontend/src/components/ui/modalStack.ts) |
| `HoshinoMark.tsx` | Halo emblem SVG, `HOSHINO` wordmark & pink slash context tag | [HoshinoMark.tsx](../../../../Hoshino-Frontend/src/components/ui/HoshinoMark.tsx) |
| `BlueprintBackground.tsx` | Full-viewport fixed SVG hairlines, crosshair matrix, corner brackets & target reticle | [BlueprintBackground.tsx](../../../../Hoshino-Frontend/src/components/ui/BlueprintBackground.tsx) |
| `EyebrowTag.tsx` | Skewed mono index pill (`01`/`02`/`03`/`404`) + slash-trio accent | [EyebrowTag.tsx](../../../../Hoshino-Frontend/src/components/ui/EyebrowTag.tsx) |
| `SharpButton.tsx` | Parallelogram action button (`primary`/`secondary`/`surface`/`danger`) with unclipped focus wrapper | [SharpButton.tsx](../../../../Hoshino-Frontend/src/components/ui/SharpButton.tsx) |
| `SharpTag.tsx` | Skewed metadata badge (`default`/`pink`/`lavender`, optional `wrap` prop for long chips) | [SharpTag.tsx](../../../../Hoshino-Frontend/src/components/ui/SharpTag.tsx) |
| `SharpTabs.tsx` | Accessible skewed tab bar wrapping cleanly on mobile viewports | [SharpTabs.tsx](../../../../Hoshino-Frontend/src/components/ui/SharpTabs.tsx) |
| `StatusPill.tsx` | Semantic connectivity pill with pulsing animated status dot | [StatusPill.tsx](../../../../Hoshino-Frontend/src/components/ui/StatusPill.tsx) |
| `ThemeToggle.tsx` | Dark ↔ Light mode toggle button synchronized with `Shift+T` | [ThemeToggle.tsx](../../../../Hoshino-Frontend/src/components/ui/ThemeToggle.tsx) |
| `ToastBanner.tsx` | Fixed bottom-right sharp status notification banner | [ToastBanner.tsx](../../../../Hoshino-Frontend/src/components/ui/ToastBanner.tsx) |
| `SiteFooter.tsx` | System footer with `FOOTER // HOSHINO SHARP PARALLELOGRAM SYSTEM` & 4 action buttons | [SiteFooter.tsx](../../../../Hoshino-Frontend/src/components/ui/SiteFooter.tsx) |
| `ModalShell.tsx` | Unified `document.body`-portaled modal dialog sized via `100%` of `.modal-backdrop` (`inset: 0`) for Android WebView compatibility, internal body scrolling, `Escape` & backdrop dismiss, top-right close button, and wrapping `headerExtra` | [ModalShell.tsx](../../../../Hoshino-Frontend/src/components/ui/ModalShell.tsx) |
