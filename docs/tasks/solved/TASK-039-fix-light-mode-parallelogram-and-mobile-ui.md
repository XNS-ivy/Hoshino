---
id: TASK-039
status: solved
tags: [task, solved, frontend, light-mode, mobile-ui, css]
aliases: [TASK-039, Fix Light Mode Sharp Geometry & Mobile UI]
created: 2026-12-11
updated: 2026-12-11
---

# ✅ `TASK-039`: Unify Light Mode Sharp Parallelogram Geometry & Fix All Mobile UI Bugs

> **Status**: ✅ Solved — Automated checks & local preview visual QA complete (pending live `/root/Hoshino` deployment QA with active backend `:3040`)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

---

## 🎯 Objective & Scope
Resolve all visual regressions discovered in live Chrome Dark & Light mode inspections (`400×642`, `390×844`, and `1440×900`) across every route and modal of `Hoshino-Frontend`:
1. **Light Mode (`[data-theme="light"]`) Parity with Dark Mode**:
   - Restored the exact **Sharp Parallelogram System** (`0px` border radii + slanted `clip-path` cuts on `.sharp-btn`, `.sharp-tag`, `.sharp-blade`, `.slash-trio span`, `.eyebrow-tag__num`, `.hero-backplate-outer`, `.hero-backplate-inner`, `.hero-tactical-slashes span`, `.hero-callout__ribbon`, `.sharp-tab`, `.tactical-switch`) by removing all `[data-theme="light"]` `clip-path: none` overrides in [sharp.css](../../../Hoshino-Frontend/src/styles/sharp.css) and setting all `--radius-*` tokens to `0px` in [tokens.css](../../../Hoshino-Frontend/src/styles/tokens.css).
   - Replaced flat grey `--color-btn-secondary-bg: #71717a` with Sakura-tinted `#f6e2ed` (`--color-btn-secondary-text: #2d1624`), strengthened Light Mode hairline border tokens (`--color-border-subtle` / `--color-border-strong` / `--color-border-glow`) and theme-aware `--shadow-callout`, and fixed `:hover:not(.sharp-tab--active)` / `:hover:not(.chat-mode-pill--active)` specificity + `currentColor` active tab icon contrast in [AnalyticsDashboard.tsx](../../../Hoshino-Frontend/src/components/analytics/AnalyticsDashboard.tsx).
   - Fixed `.chat-item` missing explicit background in [modals.css](../../../Hoshino-Frontend/src/styles/modals.css) (`background: var(--color-bg-card); color: var(--color-text-main); border: 1px solid var(--color-border-subtle)`) and Dark Mode `.chat-quoted-box--me` contrast.
2. **Mobile (`<= 768px` / `390×844`) Layout & Overflow Fixes**:
   - **Navbar Fitting**: Added `.hide-xs` compact labels in [LandingNavbar.tsx](../../../Hoshino-Frontend/src/components/landing/LandingNavbar.tsx), [Navbar.tsx](../../../Hoshino-Frontend/src/components/dashboard/Navbar.tsx), and [AgentDetailPage.tsx](../../../Hoshino-Frontend/src/pages/AgentDetailPage.tsx), tightened mobile spacing/font sizes in `sharp.css`, and enforced single-line header tags (`white-space: nowrap` default on `.sharp-tag` with opt-in `wrap` prop on [SharpTag.tsx](../../../Hoshino-Frontend/src/components/ui/SharpTag.tsx)) so `404 // ROUTE ERROR`, `+ Add`, `ThemeToggle`, and `☰` never clip or drop off-screen.
   - **CSS Grid & Card Isolation**: Converted mobile/tablet `.hero-split`, `.agent-grid-3`, `.analytics-breakdown-grid`, `.analytics-split-wide`, `.analytics-split-even`, `.modal-split-2col`, `.modal-form-grid-2`, `.migrate-pair-grid`, and `.settings-field-grid` fallbacks from `1fr` to `minmax(0, 1fr)`, added `min-width: 0` on cards/subcards/table-wrappers, added `.analytics-form-grid-2` & `.analytics-form-grid-split` stacking in [analytics.css](../../../Hoshino-Frontend/src/styles/analytics.css), and added `.analytics-panel-shell` mobile padding in [AnalyticsPage.tsx](../../../Hoshino-Frontend/src/pages/AnalyticsPage.tsx).
   - **Landing Hero & Portrait Framing**: Positioned mobile `.hero-tactical-slashes` on top-right away from `Weapon`, adjusted desktop Quote/Age spacing, added `.hero-portrait-img` top padding (`16px` desktop / `18px` mobile) so Hoshino's halo clears `.hero-backplate-inner`, and wrapped `.eyebrow-tag__copy` cleanly on `<= 640px`.
   - **Modals & Forms**: Updated [ModalShell.tsx](../../../Hoshino-Frontend/src/components/ui/ModalShell.tsx) header flex ordering (`flex: 1 1 0` title group + top-right close button on Row 1, full-width wrapped `headerExtra` on Row 2 below `640px`), spanned odd trailing KPI cards full-width in `.modal-kpi-grid`, fixed `Global Scope` alert wrapping in [CommandTogglesTab.tsx](../../../Hoshino-Frontend/src/components/settings/CommandTogglesTab.tsx), constrained mobile chat media & `.crash-breadcrumb-row`, added `agent-card-actions` / `agent-detail-actions` responsive layouts, and added missing `id`/`name` form accessibility attributes across Analytics, Crashlytics, Cookies, Chat, and Settings components.

---

## 🧩 Related Modules
- [[Hoshino-Frontend/README|Frontend MOC]] · [[Hoshino-Frontend/pages/README|Frontend Pages]] · [[Hoshino-Frontend/components/README|Frontend Components]] · [[Hoshino-Frontend/components/ui/README|UI Kit MOC]]
- [tokens.css](../../../Hoshino-Frontend/src/styles/tokens.css) · [base.css](../../../Hoshino-Frontend/src/styles/base.css) · [sharp.css](../../../Hoshino-Frontend/src/styles/sharp.css) · [analytics.css](../../../Hoshino-Frontend/src/styles/analytics.css) · [modals.css](../../../Hoshino-Frontend/src/styles/modals.css)

---

## ✅ Verification Results
- **TypeScript / Lint / Build**:
  - `bun run typecheck` (`bun tsc --noEmit`): `0` errors
  - `bun run lint` (`oxlint`): `0` warnings, `0` errors across `87` files
  - `bun run build` (`tsc -b && vite build`): `✓ built in 450ms` (`dist/assets/index-CaSp-477.css` `40.99 kB`, `dist/assets/index-D__9jrUM.js` `616.94 kB`)
- **Live Browser Visual QA (`http://127.0.0.1:3042/`)**:
  - Verified Light Mode (`1440×900` desktop & `390×844` mobile) and Dark Mode (`390×844` mobile) across `/`, `/console`, `CrashlyticsModal`, `DatabaseModal`, `CookiesModal`, `CreateAgentModal`, `/console/agents/agent_arif` header/error view, `/analytics` (all 5 tabs), and `/not-found-check`.
  - *Scope note*: `10.185.149.106:3041` serves a separate remote Linux checkout (`/root/Hoshino/Hoshino-Frontend`); populated agent cards, `ChatConsoleModal` threads, `AgentSettingsModal` live records, and populated analytics charts depend on backend `:3040` and should be spot-checked once deployed/synced to that host.
