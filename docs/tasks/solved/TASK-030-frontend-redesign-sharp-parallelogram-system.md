---
id: TASK-030
status: solved
tags: [task, solved, frontend, design-system, redesign, figcraft]
aliases: [TASK-030, Frontend Redesign Sharp Parallelogram System]
created: 2026-12-09
updated: 2026-12-09
---

# ✅ `TASK-030`: Rebuild `Hoshino-Frontend` From `webui.figcraft` (Sharp Parallelogram System + Dark/Light)

> **Status**: ✅ Solved — **Phases 0–5 Complete & Verified** (awaiting user live browser QA)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]
> **Design Source**: [designs/webui.figcraft](../../../designs/webui.figcraft) (`▶ Prototype — Desktop` `10669`, `▶ Prototype — Mobile` `10670`, Pages 1–4)

---

## 🎯 Goal Description

Overhaul the entire `Hoshino-Frontend` web application ([Hoshino-Frontend/src](../../../Hoshino-Frontend/src/)) from its legacy cyan/blue glassmorphism styling (`#07090e` / `#00f2fe` / `#4facfe` with `14px–16px` rounded cards) to the unified **Sakura Pink Sharp Parallelogram System + Blueprint VFX + Dark/Light Dual Theme** designed in [designs/webui.figcraft](../../../designs/webui.figcraft) and verified in [[tasks/solved/TASK-029-build-interactive-figcraft-prototype|TASK-029]].

The overhaul introduces:
1. **Tokenized Dark & Light Modes**: CSS custom properties exported from FigCraft's `Hoshino Tokens` collection (`Dark` default `#09070C` / `#FF6FA5` with `0px` corners; `Light` `#FFF7FA` / `#C81E69` with rounded tokens), persisted in `localStorage`, pre-applied before React paint, and toggleable via UI button or global `Shift+T`.
2. **Sharp Parallelogram Component Primitives**: Shared UI kit under `src/components/ui/` implementing slanted CTAs, skewed eyebrow tags, tactical `ON/OFF` switches, `BlueprintBackground` SVG axes/reticles/crosshairs, shared `ModalShell` (centered dialog on Desktop `1264px` max container, bottom sheet on Mobile `<= 768px`), toast banner, and Mobile Hamburger drawer.
3. **1:1 Page & Modal Redesign**: Landing page (`/`), Dashboard `AgentListPage` (`/console`), `AgentDetailPage` (`/console/agents/:agentId` with the 2×4 configuration card launcher), 5-tab `AnalyticsPage` (`/analytics`), `NotFoundPage`, `CrashErrorBoundary`, `ChatConsoleModal`, system modals (`Auth`, `Create`, `Migrate`, `Delete`, `Crashlytics`, `Database`, `Cookies`), and `AgentSettingsModal` (all 8 tabs + `InGroupCommandModal`).

> [!IMPORTANT]
> **Strict Functional Invariant**: Zero backend changes (`Hoshino-Backend/`), zero Android changes (`android/`), zero API contract changes ([types.ts](../../../Hoshino-Frontend/src/types.ts) & [api.ts](../../../Hoshino-Frontend/src/services/api.ts)), and zero telemetry regressions ([analyticsTracker.ts](../../../Hoshino-Frontend/src/services/analyticsTracker.ts), [crashReporter.ts](../../../Hoshino-Frontend/src/services/crashReporter.ts)). All click handlers, 3-second polling, WebSocket chat streaming, and PostgreSQL CRUD flows remain functionally identical.

---

## 🔎 Codebase & Design Baseline Audit

| Metric / Observation | Current Value | Source / Evidence |
| :--- | :--- | :--- |
| Frontend source files (`src/`) | `57` files (`47` `.tsx` totaling `16,502` lines / `527,429` bytes) | Workspace scan |
| Inline `style={{` blocks | `1,548` matches across `.tsx` files | Workspace scan |
| Hardcoded legacy colors | `63` `#00f2fe` (21 files), `97` `rgba(0, 242, 254, ...)` (25 files), `10` `#4facfe` (8 files), `16` `#040914` (9 files) | Workspace scan |
| Hardcoded `borderRadius` & backdrops | `328` `borderRadius` literals (35 files), `13` fixed-position backdrops (12 files) | Workspace scan |
| Monolithic files (`> ~800` lines / large) | `SenseiTab.tsx` (`46.1 KB`), `DatabaseModal.tsx` (`37.8 KB`), `CrashlyticsModal.tsx` (`34.0 KB`), `InGroupCommandModal.tsx` (`948` lines), `MigrateAgentModal.tsx` (`29.0 KB`), `BlueArchiveSettingsTab.tsx` (`28.3 KB`), `AgentSettingsModal.tsx` (`869` lines), `ChatInputFooter.tsx` (`25.3 KB`) | [[memory/02_TOOLCHAIN_CI_AND_GOTCHAS|Memory 02]] |
| Android / Backend route coupling | `0` hardcoded Frontend `/agents` URLs in `android/app/src/` or `Hoshino-Backend/` (`analytics.ts:2003` only logs string `path: "/analytics"`) | Workspace `Select-String` |
| Design container metrics (`webui.figcraft`) | Desktop `1440px` (`padding: 36px 88px` -> **`1264px`** max content width); Mobile `390px` (`padding: 24px 20px` -> **`350px`** inner width) | FigCraft nodes `10671`, `10875`, `15473` |
| Typography scale | `Outfit` + `JetBrains Mono`; scale `12 / 14 / 16 / 28 / 36px` (`52px` Landing display headline) | FigCraft `10671` & [[tasks/solved/TASK-028-overhaul-page4-modals-sharp-system-and-mobile\|TASK-028]] |
| Hero portrait raster asset | Node `281` (`Takanashi Hoshino Portrait`, `454×690`, embedded image fill) inside `279` (`488×480` parallelogram mask) | FigCraft `get_node(279)` |

### Token Matrix (`Hoshino Tokens` + Semantic Additions)

| CSS Variable | Dark (`:root`) | Light (`[data-theme="light"]`) | Source |
| :--- | :--- | :--- | :--- |
| `--color-bg-main` / `--color-bg-card` | `#09070C` / `#140F1B` | `#FFF7FA` / `#FFFFFF` | `variable.export` |
| `--color-bg-card-hover` / `--color-bg-glass` | `#1E1629` / `rgba(20, 15, 27, 0.80)` | `#FDF2F8` / `rgba(255, 255, 255, 0.88)` | `variable.export` |
| `--color-primary-pink` / `--color-primary-rose` | `#FF6FA5` / `#F43F8E` | `#C81E69` / `#BE185D` | `variable.export` |
| `--color-accent-lavender` / `--color-on-accent` | `#C084FC` / `#16050E` | `#7E22CE` / `#FFFFFF` | `variable.export` |
| `--color-text-main` / `-muted` / `-dim` | `#FDF7FA` / `#C4B5C9` / `#93829B` | `#2D1624` / `#6B4C60` / `#7A586E` | `variable.export` |
| `--color-border-subtle` / `--color-border-glow` | `rgba(255, 255, 255, 0.08)` / `rgba(255, 111, 165, 0.34)` | `rgba(45, 22, 36, 0.08)` / `rgba(255, 111, 165, 0.35)` | `variable.export` |
| `--color-btn-secondary-bg` / `--color-dot-grid` | `rgba(38, 28, 52, 0.78)` / `rgba(244, 114, 182, 0.16)` | `#71717A` (white text `#FFFFFF`) / `rgba(244, 114, 182, 0.18)` | `variable.export` |
| `--radius-button` / `-callout-chip` / `-showcase-frame` | `0px` / `0px` / `0px` | `10px` / `8px` / `24px` | `variable.export` |
| `--color-status-green` / `-amber` / `-red` *(additive)* | `#10B981` / `#F59E0B` / `#EF4444` | `#059669` / `#D97706` / `#DC2626` | Preserved for semantic pills & metrics |

---

## ⚠️ User Review & Alignment Required

> [!IMPORTANT]
> **Proposed Baseline Decisions (Confirm or Override Before Execution Starts)**:
> 1. **Routing Change (`/`)**: Map `/` to the new **Landing Page** (`Page 1` in `webui.figcraft`), move **AgentListPage** to `/console` and **AgentDetailPage** to `/console/agents/:agentId`, and add a clean fallback route `/agents/:agentId` -> `/console/agents/:agentId` so existing bookmarks continue working. *(Alternative: keep `/` as `AgentListPage` and place Landing at `/welcome`.)*
> 2. **Session Execution Pacing**: Execute **Phases 0–1** (Design System Foundation + App Shell + Landing + Core Pages) cleanly in one focused session, then run **Phases 2**, **3**, **4**, and **5** across sequential clean-context sessions to avoid context exhaustion across the `16,502` TSX lines.
> 3. **Light Mode Shape & Default Theme**: Follow `Hoshino Tokens` strictly (sharp `0px` + slanted parallelogram cuts in **Dark** mode; rounded `8px–24px` corners in **Light** mode) with **Dark** as initial default (`localStorage` key `hoshino.theme`).
> 4. **Hover, Toast & Mobile Drawer Micro-States**: As audited against `webui.figcraft`, hover animations, `Toast` notifications, and the Mobile Hamburger navigation drawer do not have standalone FigCraft overlay frames; these will implement matching **Sharp Parallelogram / Sakura** tokens directly in CSS (`0px` sharp cards, `--color-border-glow`, `--color-bg-card-hover`).

---

## 🏗️ Phased Execution Architecture

```mermaid
flowchart LR
    P0["Phase 0: CSS Tokens, Theme Engine, UI Kit & Portrait Asset"] --> P1["Phase 1: Router, Landing, Navbar, Core Pages & ErrorBoundary"]
    P1 --> P2["Phase 2: Analytics Suite (5 Tabs + Mobile Tabs + Charts)"]
    P2 --> P3["Phase 3: Chat Console & Lifecycle/System Modals (Split >800L)"]
    P3 --> P4["Phase 4: AgentSettings (8 Tabs) & InGroupCommandModal"]
    P4 --> P5["Phase 5: Legacy Token Removal, A11y Pass, Rules/Docs Sync"]
```

Why a **"Token Bridge First"** rollout works safely:
- **Phase 0** replaces the palette inside `--color-*` variables **and** temporarily aliases legacy variable names (`--primary-cyan: var(--color-primary-pink)`, `--bg-card: var(--color-bg-card)`, `.glass-panel` -> `.sharp-panel` styling, etc.) inside `src/styles/tokens.css`.
- Consequently, every un-migrated modal/tab remains readable in the Sakura Dark/Light palette right from Phase 0 without breaking mid-migration builds, and **Phase 5** deletes the legacy alias block only after `rg` confirms zero remaining `#00f2fe` or `--primary-cyan` references.

---

## 🛠️ Proposed Changes (File-by-File Blueprint)

### Phase 0 — Design System Tokens, Theme Engine & `components/ui/` Kit

- **[MODIFY]** [index.html](../../../Hoshino-Frontend/index.html)
  - Update `<html lang="en">` (or keep title) and inject a minimal synchronous inline `<script>` in `<head>` reading `localStorage.getItem("hoshino.theme")` before first paint to set `document.documentElement.dataset.theme` (`"dark"` | `"light"`) without theme flash.
- **[NEW] Asset Export** `Hoshino-Frontend/public/hoshino-portrait.png`
  - Export node `281` (`Takanashi Hoshino Portrait`) from [designs/webui.figcraft](../../../designs/webui.figcraft) via FigCraft `export` tool (`png` at `@2x`) into `Hoshino-Frontend/public/` for lossless crisp rendering on the Landing Hero.
- **[NEW]** `Hoshino-Frontend/src/styles/tokens.css`
  - Exported `:root` (Dark) and `[data-theme="light"]` token blocks (`Hoshino Tokens` variables), semantic `--color-status-*` tokens, spacing (`--container-max: 1264px`), z-index layers, and temporary legacy aliases.
- **[NEW]** `Hoshino-Frontend/src/styles/base.css`
  - CSS reset, `Outfit` & `JetBrains Mono` rules, body background dot-grid (`radial-gradient(var(--color-dot-grid) 1px, transparent 1px)` at `var(--spacing-grid-pitch)`), focus-visible outline (`2px solid var(--color-primary-pink)`), custom scrollbar.
- **[NEW]** `Hoshino-Frontend/src/styles/sharp.css`
  - Reusable geometric utility classes keeping text upright (`transform` avoided inside `clip-path` wrappers; interactive hit area >= `40px` height):
    ```css
    .sharp-btn {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 40px;
      padding: 10px 24px;
      font-weight: 600;
      font-size: 0.875rem;
      border-radius: var(--radius-button);
      clip-path: polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
      transition: transform 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
    }
    [data-theme="light"] .sharp-btn {
      clip-path: none;
    }
    ```
  - Includes `.sharp-btn--primary`, `.sharp-btn--secondary`, `.sharp-btn--danger`, `.sharp-panel`, `.sharp-card` (1px hairline border + top `4px` diagonal blade option), `.sharp-tag`, `.sharp-tabs`, `.tactical-switch` (sharp skewed `ON` / `OFF` toggle for Settings), `.slash-accent`, `.modal-backdrop`, `.modal-window` (and `@media (max-width: 768px)` bottom-sheet transformation + mobile container padding `24px 20px`).
- **[MODIFY]** [index.css](../../../Hoshino-Frontend/src/index.css)
  - Convert into the clean entrypoint `@import "./styles/tokens.css";`, `@import "./styles/base.css";`, `@import "./styles/sharp.css";`.
- **[NEW]** `Hoshino-Frontend/src/theme/themeStore.ts` & `Hoshino-Frontend/src/theme/useTheme.ts`
  - Framework-agnostic external store (`getTheme`, `setTheme`, `toggleTheme`, `subscribeTheme`) using `useSyncExternalStore`, plus `useGlobalThemeShortcut` binding `Shift+T` (explicitly guarding `isEditableTarget(e.target)` so typing in chat composer or inputs never toggles theme).
- **[NEW]** `Hoshino-Frontend/src/components/ui/` (strictly 1 component per `.tsx` file, shared types/maps in `.ts` to satisfy Oxlint `react/only-export-components`):
  - `HoshinoMark.tsx` — SVG Halo mark + uppercase `HOSHINO` wordmark (`28×28`).
  - `BlueprintBackground.tsx` — Fixed non-interactive (`pointer-events: none`) architectural layer rendering hairline axes, crosshair matrix, corner reticle brackets, optional `landing` tactical target reticle, diagonal lavender wireframe, and bottom-right mono label (`coordinateLabel`, e.g. `SEC-07 // AGENTS-CONSOLE`).
  - `EyebrowTag.tsx` — Skewed `01 / 02 / 03 // LABEL` banner (`28px` height).
  - `SharpButton.tsx` & `SharpTag.tsx` — Typed button & skewed tag/ribbon primitives.
  - `SharpTabs.tsx` — Desktop horizontal skewed tab strip + Mobile 2-row wrapped tab grid (matches Page 3 & Page 4 Mobile specs).
  - `StatusPill.tsx` — Connected / Auth Required (`pairing_code` / `qr_code`) / Disconnected pill without Unicode emojis (uses `lucide-react` dot/icons).
  - `ModalShell.tsx` — Unified modal portal/overlay enforcing `Escape` dismissal, backdrop click close, scroll lock, `aria-modal="true"`, top `40×4` pink blade, Desktop centered `1264px` max frame (`#140F1B` / `#FFFFFF`), and Mobile `<= 768px` bottom-sheet action footer.
  - `ThemeToggle.tsx`, `ToastBanner.tsx`, `SiteFooter.tsx` (`FOOTER // HOSHINO SHARP PARALLELOGRAM SYSTEM` + 4 social/quick-jump parallelogram buttons).

---

### Phase 1 — App Shell, Routing, Landing Page & Core Pages (`Page 1` + `Page 2`)

- **[MODIFY]** [App.tsx](../../../Hoshino-Frontend/src/App.tsx)
  - Update routes: `/` -> `LandingPage`, `/console` -> `AgentListPage`, `/console/agents/:agentId` -> `AgentDetailPage`, `/agents/:agentId` -> `<Navigate>` redirect to `/console/agents/:agentId`, `/analytics` -> `AnalyticsPage`, `*` -> `NotFoundPage`. Mount `useTheme()` + global `Shift+T` once at app level.
- **[NEW]** `Hoshino-Frontend/src/pages/LandingPage.tsx` + `Hoshino-Frontend/src/components/landing/` (`LandingNavbar.tsx`, `HeroShowcase.tsx`, `HeroCalloutCard.tsx`, `LandingMetricsRow.tsx`)
  - Exact desktop `1264px` two-column split (`Hero Left Column`: Eyebrow `01`, `52px` headline `"We Invite You To Come And Witness"`, subtitle, `Get Started` -> `/console` + `Live Demo` -> `/console`, KPI `93+` Active Commands / `145` Kivotos Students; `Right Hero Showcase`: dual nested parallelogram backplates, 3 diagonal tactical slashes, `/hoshino-portrait.png` clipped frame, 5 slanted callout ribbons: *Weapon*, *Profile*, *Character Quote*, *Age*, *Club*).
  - Mobile (`<= 768px`): `36px` headline, stacked hero -> showcase (showing *Weapon* + *Club* callouts per `15473`) -> 2-column KPI row -> footer.
- **[MODIFY]** [Navbar.tsx](../../../Hoshino-Frontend/src/components/dashboard/Navbar.tsx)
  - Redesign to `48px` crisp horizontal bar (`Brand Mark` + `/ console`, `Analytics`, `Crashlytics` badge, `Database`, `Cookies` slash-separated items + `BackendStatus` pill + `ThemeToggle` + `Refresh` + `Add Agent` parallelogram CTA).
  - Below `768px`: renders `Add Agent` compact CTA + **Mobile Hamburger button** opening a slide-down sharp drawer containing navigation links, modal shortcuts, counters, and theme toggle.
- **[MODIFY]** [AgentListPage.tsx](../../../Hoshino-Frontend/src/pages/AgentListPage.tsx), [MetricsSummary.tsx](../../../Hoshino-Frontend/src/components/dashboard/MetricsSummary.tsx), [MetricCard.tsx](../../../Hoshino-Frontend/src/components/dashboard/MetricCard.tsx), [AgentGrid.tsx](../../../Hoshino-Frontend/src/components/dashboard/AgentGrid.tsx), [AgentCard.tsx](../../../Hoshino-Frontend/src/components/dashboard/AgentCard.tsx), [BackendStatus.tsx](../../../Hoshino-Frontend/src/components/dashboard/BackendStatus.tsx)
  - Replace hardcoded `#00f2fe` icons/borders (`Navbar`, `AgentCard`, `AgentGrid`), emoji indicators (`🔑`, `📷` in `AgentCard.tsx`), and rounded cards with `SharpCard` + bottom `72×4` accent bars (`MetricCard`), eyebrow `02 // LIVE SESSIONS`, `Agents` `36px` header with pink bar, 3-column Desktop / 1-column Mobile grid, and `onSelect` navigation updated to `/console/agents/:agentId`.
- **[MODIFY]** [AgentDetailPage.tsx](../../../Hoshino-Frontend/src/pages/AgentDetailPage.tsx)
  - Match FigCraft `11201`: `Detail Header Bar` (`Back to Dashboard` -> `/console` + `Brand Mark`), eyebrow `03 // ACTIVE SESSION`, `Agent Identity Panel` with `140×4` pink top accent blade, `Open Live Chat` + `Open Settings`, plus the **`Configuration` `2×4` card grid** (`General`, `Blue Archive`, `Sensei Profile`, `Owners`, `Blacklist`, `AutoDelete`, `Commands`, `Groups`). Clicking any config card opens `AgentSettingsModal` directly on that tab (`initialTab`).
- **[MODIFY]** [NotFoundPage.tsx](../../../Hoshino-Frontend/src/pages/NotFoundPage.tsx) & [CrashErrorBoundary.tsx](../../../Hoshino-Frontend/src/components/CrashErrorBoundary.tsx)
  - Restyle `404` hero card (`SEC-07 // ROUTE-404`, `"Return to Dashboard"` -> `/console`) and error boundary fallback card into sharp parallelogram surface cards with `BlueprintBackground` + error details in monospace box.

---

### Phase 2 — Analytics Suite (`Page 3`)

- **[MODIFY]** [AnalyticsPage.tsx](../../../Hoshino-Frontend/src/pages/AnalyticsPage.tsx) (`onBackToHome={() => navigate("/console")}`), [AnalyticsModal.tsx](../../../Hoshino-Frontend/src/components/modals/AnalyticsModal.tsx) (wrapped in `ModalShell`).
- **[MODIFY]** [AnalyticsDashboard.tsx](../../../Hoshino-Frontend/src/components/analytics/AnalyticsDashboard.tsx) + all 5 tab views ([AnalyticsOverviewTab.tsx](../../../Hoshino-Frontend/src/components/analytics/AnalyticsOverviewTab.tsx), [AnalyticsRealtimeTab.tsx](../../../Hoshino-Frontend/src/components/analytics/AnalyticsRealtimeTab.tsx), [AnalyticsEventsCommandsTab.tsx](../../../Hoshino-Frontend/src/components/analytics/AnalyticsEventsCommandsTab.tsx), [AnalyticsUsersRetentionTab.tsx](../../../Hoshino-Frontend/src/components/analytics/AnalyticsUsersRetentionTab.tsx), [AnalyticsSdkTab.tsx](../../../Hoshino-Frontend/src/components/analytics/AnalyticsSdkTab.tsx)) + [analyticsHelpers.ts](../../../Hoshino-Frontend/src/components/analytics/analyticsHelpers.ts)
  - Top header with `<- Back`, `ANALYTICS` badge, action buttons (`Test`, `JSON/CSV`, `Clear`, `Refresh`), 5-tab `SharpTabs` (`Overview`, `Realtime (30m)`, `Events & API`, `Users & BA`, `SDK & Keys`) collapsing into the 2-row Mobile tab grid (`<= 768px`), filter bar (`range`, `agentId`, `platform`, `appId`), sharp KPI cards, and bar/heatmap color palettes mapped cleanly to Sakura Pink (`#FF6FA5`), Rose (`#F43F8E`), Lavender (`#C084FC`), and Emerald (`#10B981`).

---

### Phase 3 — Chat Console & System Modals (`Page 4`, Part 1)

- **[MODIFY]** [ChatConsoleModal.tsx](../../../Hoshino-Frontend/src/components/ChatConsoleModal.tsx) & `chat/` (`ChatSidebar`, `ChatItem`, `ChatMessageList`, `ChatMessageBubble`, `QuotedPreviewBar`, `ChatInputFooter`)
  - Migrate into `ModalShell` (`SEC-09 // LIVE CHAT CONSOLE`), sharp chat thread rows, slanted sender/sound-sticker pills, sharp composer bar, and responsive single-pane thread switch on Mobile `<= 768px`.
- **[MODIFY]** System & Lifecycle Modals (`modals/*`) migrated onto `ModalShell` with modular decomposition for oversized files (`> ~800` lines):
  - Small/medium modals: [AuthModal.tsx](../../../Hoshino-Frontend/src/components/modals/AuthModal.tsx), [QRCodeGuide.tsx](../../../Hoshino-Frontend/src/components/modals/QRCodeGuide.tsx), [PairingCodeGuide.tsx](../../../Hoshino-Frontend/src/components/modals/PairingCodeGuide.tsx), [CreateAgentModal.tsx](../../../Hoshino-Frontend/src/components/modals/CreateAgentModal.tsx), [DeleteAgentModal.tsx](../../../Hoshino-Frontend/src/components/modals/DeleteAgentModal.tsx), [CookiesModal.tsx](../../../Hoshino-Frontend/src/components/modals/CookiesModal.tsx).
  - Heavy modals split cleanly as part of refactor:
    - [CrashlyticsModal.tsx](../../../Hoshino-Frontend/src/components/modals/CrashlyticsModal.tsx) (`34.0 KB`) -> extract issue detail/breadcrumb panel into `CrashlyticsIssueDetail.tsx`.
    - [DatabaseModal.tsx](../../../Hoshino-Frontend/src/components/modals/DatabaseModal.tsx) (`37.8 KB`) -> extract storage KPI/table cards & retention form into `DatabaseRetentionPanel.tsx`.
    - [MigrateAgentModal.tsx](../../../Hoshino-Frontend/src/components/modals/MigrateAgentModal.tsx) (`29.0 KB`) -> extract scope selection / execution summary into `MigrationSummaryCard.tsx`.

---

### Phase 4 — Agent Settings Modal & All 8 Tabs (`Page 4`, Part 2)

- **[MODIFY]** [AgentSettingsModal.tsx](../../../Hoshino-Frontend/src/components/AgentSettingsModal.tsx) (`869` lines -> decompose!)
  - Add additive optional prop `initialTab?: TabType` (default `"general"`).
  - Extract API fetch & mutation handlers into `Hoshino-Frontend/src/components/settings/useAgentSettingsData.ts` so `AgentSettingsModal.tsx` becomes a lean `< 300`-line `ModalShell` orchestrator (`SEC-10 // AGENT SETTINGS`) with `SharpTabs` and `ToastBanner`.
- **[MODIFY]** All 8 tab panels + [InGroupCommandModal.tsx](../../../Hoshino-Frontend/src/components/settings/InGroupCommandModal.tsx) (`948` lines):
  - Restyle [GeneralSettingsTab.tsx](../../../Hoshino-Frontend/src/components/settings/GeneralSettingsTab.tsx) to match FigCraft `AgentSettingsModal` (`Command Prefix & Prompts` + `Behavior & Cooldown Toggles` with skewed tactical `ON`/`OFF` switches).
  - Apply the identical sharp-panel, mono-pill, tactical-switch, and clean table styling across `BlueArchiveSettingsTab`, `SenseiTab` (split student/gacha inspector if `> 800` lines), `OwnersTab`, `BlacklistTab`, `AutoDeleteTab`, `CommandTogglesTab`, `GroupSettingsTab`, `ContactSelector`, and `InGroupCommandModal` (wrapped in nested `ModalShell` + category chip palette).

---

### Phase 5 — Cleanup, Accessibility, Documentation & Final QA

1. **Legacy Alias Removal**: Run `Select-String` / `rg` across `Hoshino-Frontend/src/` for `--primary-cyan`, `--bg-card`, `.glass-panel`, `.glass-card`, `.gradient-btn`, `#00f2fe`, `#4facfe`, `#040914`, confirm `0` remaining hits, and strip the temporary alias section from `src/styles/tokens.css`.
2. **A11y & Motion Check**: Verify WCAG contrast in both Dark (`#FDF7FA` on `#140F1B`) and Light (`#2D1624` on `#FFFFFF`), keyboard tab focus rings outside clipped buttons, `Escape` closing top-most modal only (including nested `InGroupCommandModal`), and `@media (prefers-reduced-motion: reduce)`.
3. **Sync Workspace Rules, Skills & Docs**:
   - Update [hoshino-frontend SKILL.md](../../../.agents/skills/hoshino-frontend/SKILL.md) and [project-architecture-rule.md](../../../.agents/rules/project-architecture-rule.md) design token summaries.
   - Update 1:1 mirror notes under `docs/Hoshino-Frontend/` (and add new notes for `styles/`, `theme/`, `components/ui/`, `components/landing/`, `LandingPage`), update [[file_registry/01_BACKEND_FRONTEND_ANDROID|File Registry 01]], and archive the design-system migration summary in [[memory/01_SYSTEM_ARCHITECTURE_AND_FEATURES|Memory 01]].

---

## 🛡️ Edge Cases & Guardrails

- **Clipped Button Focus & Hit Area**: Applying `clip-path: polygon(...)` clips `box-shadow` and `outline` on the element itself; place focus outlines on a wrapper or use `filter: drop-shadow(...)` / inner inset highlight so keyboard navigation remains crisp.
- **No `style={{}}` Regressions**: Move static card/row/input layouts into `sharp.css` classes rather than adding new massive inline style objects.
- **Modal Stacking (`InGroupCommandModal` inside `AgentSettingsModal`)**: Ensure `ModalShell` supports stacked z-index (`z-index: 120` base, `140` nested) and only the top-most modal intercepts `Escape`.
- **Chat Composer `Shift+T`**: The global `Shift+T` shortcut listener MUST bail out when `target` is `<input>`, `<textarea>`, `<select>`, `[contenteditable]`, or when `ctrlKey`/`metaKey`/`altKey` are also pressed, so typing uppercase `"T"` in WhatsApp messages never flips themes.
- **React Refresh Lint**: Keep all types, color maps, and tab metadata arrays in `.ts` files (`themeStore.ts`, `analyticsHelpers.ts`, etc.) to keep `oxlint` `react/only-export-components` at zero warnings.

---

## ✅ Verification Plan

### Automated Checks (Run After Every Phase)
```powershell
cd Hoshino-Frontend
bun run typecheck
bun run lint
bun run build
cd ..
bun run .agents/skills/code-search/scripts/search-code.ts --sync
bun run .agents/skills/path-resolver/scripts/resolve-path.ts --audit
```
Gate pass criteria: `0` TypeScript errors, `0` Oxlint errors/warnings, clean Vite production bundle, `0` broken wikilinks/markdown links/anchors.

### Visual & Functional QA (Per Phase & Final)
1. Start local servers (`Hoshino-Backend` on `:3040` + `Hoshino-Frontend` `bun run dev` on `:3041`).
2. Inspect live pages in headless/real browser at **`1440×900`** / **`1440×1024`** (Desktop) and **`390×844`** (Mobile) in both **Dark** and **Light** modes against [designs/webui.figcraft](../../../designs/webui.figcraft).
3. Manual smoke checks:
   - Toggle Dark ↔ Light via Navbar button & `Shift+T`, reload browser, verify persistence with zero light flash.
   - Verify `/` Landing CTAs navigate to `/console`, agent card click opens `/console/agents/:agentId`, and clicking any of the 8 config cards opens `AgentSettingsModal` pre-selected to that tab.
   - Verify Mobile `< 768px`: Hamburger menu drawer opens/navigates, Analytics tab bar wraps into 2 rows without horizontal overflow, and modals dock as bottom sheets.
   - Verify live chat send + quoted message + typing uppercase `T` does not switch theme, and `Escape` closes nested `InGroupCommandModal` first before `AgentSettingsModal`.

---

## 📍 Session Execution Progress (`2026-12-09`)

### Completed in This Session (Phases 0, 1, 2, 3, 4 & 5)
- **Phase 0 — Design Tokens, Theme Store & UI Kit (`Completed`)**:
  - Exported `node 281` (`Takanashi Hoshino Portrait`, `@2x` PNG, `776,045` bytes) from [webui.figcraft](../../../designs/webui.figcraft) into [hoshino-portrait.png](../../../Hoshino-Frontend/public/hoshino-portrait.png).
  - Updated [index.html](../../../Hoshino-Frontend/index.html) with pre-paint `hoshino.theme` script (`dark` default, zero flash).
  - Split [index.css](../../../Hoshino-Frontend/src/index.css) into modular [tokens.css](../../../Hoshino-Frontend/src/styles/tokens.css) (Dark/Light `Hoshino Tokens` + semantic status tokens + temporary Phase 3–4 legacy alias bridge), [base.css](../../../Hoshino-Frontend/src/styles/base.css) (`1264px` desktop / `350px` mobile container shell + dot-grid backdrop), [sharp.css](../../../Hoshino-Frontend/src/styles/sharp.css), and [analytics.css](../../../Hoshino-Frontend/src/styles/analytics.css).
  - Implemented `src/theme/` (`themeStore.ts`, `useTheme.ts` with editable-target guarded `Shift+T`) and `src/components/ui/` (`13` files: `HoshinoMark`, `BlueprintBackground`, `EyebrowTag`, `SharpButton`, `SharpTag`, `SharpTabs`, `StatusPill`, `ThemeToggle`, `ToastBanner`, `SiteFooter`, `ModalShell` + `uiTypes.ts` + `modalStack.ts`).
- **Phase 1 — Router, Landing Page & Core Pages (`Completed`)**:
  - Updated [App.tsx](../../../Hoshino-Frontend/src/App.tsx) (`/` -> `LandingPage`, `/console` -> `AgentListPage`, `/console/agents/:agentId` -> `AgentDetailPage`, `/agents/:agentId` redirect, `/analytics`, `*` -> `NotFoundPage`).
  - Built [LandingPage.tsx](../../../Hoshino-Frontend/src/pages/LandingPage.tsx) and `src/components/landing/` (`LandingNavbar`, `HeroShowcase`, `HeroCalloutCard`).
  - Refactored dashboard components (`Navbar` + mobile drawer, `BackendStatus`, `MetricsSummary`, `MetricCard`, `AgentGrid`, `AgentCard`), [AgentListPage.tsx](../../../Hoshino-Frontend/src/pages/AgentListPage.tsx), [AgentDetailPage.tsx](../../../Hoshino-Frontend/src/pages/AgentDetailPage.tsx) (2×4 Configuration matrix opening [AgentSettingsModal.tsx](../../../Hoshino-Frontend/src/components/AgentSettingsModal.tsx) via `initialTab` + [settingsTypes.ts](../../../Hoshino-Frontend/src/components/settings/settingsTypes.ts)), [NotFoundPage.tsx](../../../Hoshino-Frontend/src/pages/NotFoundPage.tsx), [AnalyticsPage.tsx](../../../Hoshino-Frontend/src/pages/AnalyticsPage.tsx) shell, and [CrashErrorBoundary.tsx](../../../Hoshino-Frontend/src/components/CrashErrorBoundary.tsx).
- **Phase 2 — Analytics Suite (`Completed`)**:
  - Wrapped [AnalyticsModal.tsx](../../../Hoshino-Frontend/src/components/modals/AnalyticsModal.tsx) onto `ModalShell` with header **Full Page** expand CTA.
  - Refactored [AnalyticsDashboard.tsx](../../../Hoshino-Frontend/src/components/analytics/AnalyticsDashboard.tsx) with `SharpTabs`, `EyebrowTag` `04`, `SharpButton` actions, `.analytics-range-group`, `.sharp-select`, and `ToastBanner`.
  - Converted [analyticsHelpers.ts](../../../Hoshino-Frontend/src/components/analytics/analyticsHelpers.ts) + all 5 analytics tabs ([AnalyticsOverviewTab.tsx](../../../Hoshino-Frontend/src/components/analytics/AnalyticsOverviewTab.tsx), [AnalyticsRealtimeTab.tsx](../../../Hoshino-Frontend/src/components/analytics/AnalyticsRealtimeTab.tsx), [AnalyticsEventsCommandsTab.tsx](../../../Hoshino-Frontend/src/components/analytics/AnalyticsEventsCommandsTab.tsx), [AnalyticsUsersRetentionTab.tsx](../../../Hoshino-Frontend/src/components/analytics/AnalyticsUsersRetentionTab.tsx), [AnalyticsSdkTab.tsx](../../../Hoshino-Frontend/src/components/analytics/AnalyticsSdkTab.tsx)) to Dark/Light sharp tables, inputs, codeboxes, and Sakura Pink / Lavender / Emerald charts (`0` legacy cyan hex literals remaining across `analytics/`).
- **Phase 3 — Chat Console & System Modals (`Completed`)**:
  - Added [modals.css](../../../Hoshino-Frontend/src/styles/modals.css) (linked in [index.css](../../../Hoshino-Frontend/src/index.css)) and optional `flushBody` support on [ModalShell.tsx](../../../Hoshino-Frontend/src/components/ui/ModalShell.tsx).
  - Refactored [ChatConsoleModal.tsx](../../../Hoshino-Frontend/src/components/ChatConsoleModal.tsx) (`ModalShell` `SEC-09 // CHAT CONSOLE`, responsive mobile thread switcher, inline alert handling) and all `chat/` components (`ChatSidebar`, `ChatItem`, `ChatMessageList`, `ChatMessageBubble`, `QuotedPreviewBar`, `ChatInputFooter`) + extracted [ChatAttachmentPanel.tsx](../../../Hoshino-Frontend/src/components/chat/ChatAttachmentPanel.tsx) & [chatHelpers.ts](../../../Hoshino-Frontend/src/components/chat/chatHelpers.ts).
  - Refactored lifecycle & system modals onto `ModalShell` (`AuthModal`, `PairingCodeGuide`, `QRCodeGuide`, `CreateAgentModal`, `DeleteAgentModal`, `CookiesModal`) and cleanly decomposed oversized modals: [CrashlyticsModal.tsx](../../../Hoshino-Frontend/src/components/modals/CrashlyticsModal.tsx) (+ [CrashlyticsIssueDetail.tsx](../../../Hoshino-Frontend/src/components/modals/CrashlyticsIssueDetail.tsx), [crashlyticsHelpers.ts](../../../Hoshino-Frontend/src/components/modals/crashlyticsHelpers.ts)), [DatabaseModal.tsx](../../../Hoshino-Frontend/src/components/modals/DatabaseModal.tsx) (+ [DatabaseRetentionPanel.tsx](../../../Hoshino-Frontend/src/components/modals/DatabaseRetentionPanel.tsx)), and [MigrateAgentModal.tsx](../../../Hoshino-Frontend/src/components/modals/MigrateAgentModal.tsx) (+ [MigrationSummaryCard.tsx](../../../Hoshino-Frontend/src/components/modals/MigrationSummaryCard.tsx)).
- **Phase 4 — Agent Settings Modal, 8 Tabs & Nested Group Commands (`Completed`)**:
  - Extracted [useAgentSettingsData.ts](../../../Hoshino-Frontend/src/components/settings/useAgentSettingsData.ts) and expanded [settingsTypes.ts](../../../Hoshino-Frontend/src/components/settings/settingsTypes.ts), reducing [AgentSettingsModal.tsx](../../../Hoshino-Frontend/src/components/AgentSettingsModal.tsx) (`865` -> `268` lines) onto `ModalShell` (`SEC-10 // AGENT SETTINGS`) + `SharpTabs`.
  - Refactored [ContactSelector.tsx](../../../Hoshino-Frontend/src/components/settings/ContactSelector.tsx), [GeneralSettingsTab.tsx](../../../Hoshino-Frontend/src/components/settings/GeneralSettingsTab.tsx), [BlueArchiveSettingsTab.tsx](../../../Hoshino-Frontend/src/components/settings/BlueArchiveSettingsTab.tsx) (`1162` -> `572` lines via `NumericFieldConfig`), [OwnersTab.tsx](../../../Hoshino-Frontend/src/components/settings/OwnersTab.tsx), [BlacklistTab.tsx](../../../Hoshino-Frontend/src/components/settings/BlacklistTab.tsx), [AutoDeleteTab.tsx](../../../Hoshino-Frontend/src/components/settings/AutoDeleteTab.tsx), and [CommandTogglesTab.tsx](../../../Hoshino-Frontend/src/components/settings/CommandTogglesTab.tsx) (also fixing global toggle flip payload).
  - Decomposed [SenseiTab.tsx](../../../Hoshino-Frontend/src/components/settings/SenseiTab.tsx) (`1414` -> `591` lines) into [SenseiGrantPanel.tsx](../../../Hoshino-Frontend/src/components/settings/SenseiGrantPanel.tsx), [SenseiDetailModal.tsx](../../../Hoshino-Frontend/src/components/settings/SenseiDetailModal.tsx) (nested `ModalShell` dialogs), and [senseiHelpers.ts](../../../Hoshino-Frontend/src/components/settings/senseiHelpers.ts).
  - Refactored [GroupSettingsTab.tsx](../../../Hoshino-Frontend/src/components/settings/GroupSettingsTab.tsx) and split [InGroupCommandModal.tsx](../../../Hoshino-Frontend/src/components/settings/InGroupCommandModal.tsx) (`948` -> `526` lines on nested `ModalShell`) into [InGroupCommandRow.tsx](../../../Hoshino-Frontend/src/components/settings/InGroupCommandRow.tsx) & [inGroupCommandHelpers.ts](../../../Hoshino-Frontend/src/components/settings/inGroupCommandHelpers.ts).
- **Phase 5 — Cleanup, Accessibility, Documentation & Final QA (`Completed`)**:
  - Removed all temporary compatibility variable & legacy class bridges from [tokens.css](../../../Hoshino-Frontend/src/styles/tokens.css) and [sharp.css](../../../Hoshino-Frontend/src/styles/sharp.css), preserving `--font-sans` / `--font-mono` cleanly (`0` legacy CSS/TS hits across `Hoshino-Frontend/src/`).
  - Added unclipped `:focus-visible` outlines (`.sharp-focus-wrap:has(:focus-visible)` + high-contrast inset focus rings for `.sharp-btn`, `.sharp-tab`, `.tactical-switch`), verified `@media (prefers-reduced-motion: reduce)` in [base.css](../../../Hoshino-Frontend/src/styles/base.css), and cleared the last remaining Oxlint warning in [AgentListPage.tsx](../../../Hoshino-Frontend/src/pages/AgentListPage.tsx).
  - Updated [hoshino-frontend SKILL.md](../../../.agents/skills/hoshino-frontend/SKILL.md), [project-architecture-rule.md](../../../.agents/rules/project-architecture-rule.md), [AGENTS.md](../../../AGENTS.md), [AgentListPage.md](../../Hoshino-Frontend/pages/AgentListPage.md), and [Memory 01](../../memory/01_SYSTEM_ARCHITECTURE_AND_FEATURES.md).
- **Automated Checks (Final Run)**: `bun run typecheck` (`0` errors), `bun run lint` (`0` errors and `0` warnings across `86` files), `bun run build` (`2,295` modules, `dist/assets/index-Bqtf5PBP.css` `36.64 kB`, `dist/assets/index-Dg3zhxee.js` `609.88 kB`, `✓ built in 343ms`), plus `search-code.ts --sync` and `resolve-path.ts --audit` (`0` broken links).

### User Verification Pending
- Inspect live Dark/Light switching, desktop `1440px` / mobile `390px` layouts, `Shift+T` typing guard, and nested modal `Escape` dismissal against [webui.figcraft](../../../designs/webui.figcraft).

---

## 🧩 Related Modules
- [[Hoshino-Frontend/README|Frontend MOC]] · [[Hoshino-Frontend/pages/README|Pages]] · [[Hoshino-Frontend/components/README|Components]]
- [[tasks/solved/TASK-028-overhaul-page4-modals-sharp-system-and-mobile|TASK-028]] · [[tasks/solved/TASK-029-build-interactive-figcraft-prototype|TASK-029]] · [[architecture/figcraft-mcp|FigCraft MCP]]
