---
id: TASK-029
status: solved
tags: [task, solved, figcraft, design, prototype, ui]
aliases: [TASK-029, Build Interactive Runnable FigCraft Prototype]
created: 2026-12-09
updated: 2026-12-09
---

# ✅ `TASK-029`: Build Interactive Runnable FigCraft Prototype (`webui.figcraft`)

> **Status**: ✅ Solved *(Awaiting user interactive run verification in FigCraft Present mode)*
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

---

## 🎯 Objective & Scope
Transform [designs/webui.figcraft](../../../designs/webui.figcraft) into a fully interactive, runnable multi-flow FigCraft prototype (`Alt+Cmd+Enter` / `proto.present` / `proto.preview`) covering every screen in the Hoshino Web Console across **Desktop (`1440×1024`)** and **Mobile (`390×844` iPhone 14)** in both **Dark Mode** and **Light Mode**:
1. Preserve `Page 1` (`1`), `Page 2 — Core Pages` (`299`), `Page 3 — Analytics Page` (`1532`), and `Page 4 — Modals & Console` (`1903`) cleanly organized as per-page specification canvases, **with intra-page prototype flows wired** on each page so individual subsystems can also be played standalone.
2. Build two unified end-to-end runnable prototype canvases (because FigCraft prototypes resolve navigation targets strictly per page, verified via `file.exportPrototypeHtml`):
   - **`▶ Prototype — Desktop`** (`id: 10669`, set as the file's opening page via `page.setOpening`) — 30 cloned & linked Desktop screens (`15` Dark + `15` Light) arranged in a clean 6-row grid, configured for `Desktop` (`1440×1024`).
   - **`▶ Prototype — Mobile`** (`id: 10670`) — 30 cloned & linked Mobile screens (`15` Dark + `15` Light) arranged in a clean 6-row grid, configured for `iPhone 14` (`390×844`, `portrait`) with `overflow: "vertical"` scrolling on tall mobile screens.

---

## 🧩 Related Modules & Documentation
- [designs/webui.figcraft](../../../designs/webui.figcraft)
- [[architecture/figcraft-mcp|FigCraft MCP v0.18.1 Integration & Token System]]
- [[file_registry/02_DESIGNS_CI_AND_CONFIGS|File Registry — Designs & CI]]
- [[Hoshino-Frontend/pages/README|Frontend Pages]] · [[Hoshino-Frontend/components/modals/README|Frontend Modals]]
- [[tasks/solved/TASK-028-overhaul-page4-modals-sharp-system-and-mobile|TASK-028 — Page 4 Sharp Parallelogram System]]

---

## 🗺️ Flow Architecture (24 Flow Starting Points Across 6 Pages)

| Page | ID | Role | Flow Starting Points (`name` -> `start`) |
| :--- | :--- | :--- | :--- |
| **`▶ Prototype — Desktop`** *(Opening Page)* | `10669` | Unified 30-screen Desktop Dark/Light app | `Web Console — Full Journey (Dark)` (`10671`), `Console Dashboard (Dark)` (`10875`), `Web Console — Full Journey (Light)` (`10773`), `Console Dashboard (Light)` (`11038`) |
| **`▶ Prototype — Mobile`** | `10670` | Unified 30-screen Mobile Dark/Light app (`iPhone 14`) | `Mobile App Flow (Dark)` (`15473`), `Mobile Console (Dark)` (`15605`), `Mobile App Flow (Light)` (`15539`), `Mobile Console (Light)` (`15711`) |
| `Page 1` | `1` | Standalone Landing specification (4 frames) | `Landing Dark (Desktop)` (`87`), `Landing Light (Desktop)` (`183`), `Landing Dark (Mobile)` (`867`), `Landing Light (Mobile)` (`933`) |
| `Page 2 — Core Pages` | `299` | Standalone Core Pages (12 frames) | `Core Console Dark (Desktop)` (`300`), `Core Console Light (Desktop)` (`760`), `Core Console Dark (Mobile)` (`1142`), `Core Console Light (Mobile)` (`1321`) |
| `Page 3 — Analytics Page` | `1532` | Standalone 5-tab Analytics (20 frames) | `Analytics Dark (Desktop)` (`1533`), `Analytics Light (Desktop)` (`1718`), `Analytics Dark (Mobile)` (`6727`), `Analytics Light (Mobile)` (`6852`) |
| `Page 4 — Modals & Console` | `1903` | Standalone Modal Suite (24 frames) | `Modals Suite Dark (Desktop)` (`8203`), `Modals Suite Light (Desktop)` (`8979`), `Modals Suite Dark (Mobile)` (`9755`), `Modals Suite Light (Mobile)` (`10212`) |

---

## ⚙️ Implemented Interaction Map

### 1. Unified Desktop Prototype (`10669` — 30 Screens, `281` Interactions)
- **Device & Layout**: `Desktop` (`1440×1024`, `#09070C`), 6-row grid (Rows 1–3 Dark, Rows 4–6 Light), direct Present link `figcraft://present/10671`.
- **Core Journey**: `Landing` (`10671` Dark / `10773` Light) CTA buttons (`Open Console`, `Get Started`, `Live Demo`, navbar links, feature tags) navigate to `AgentListPage` (`10875`/`11038`), `AgentDetailPage` (`11201`/`11302`), `AnalyticsPage` (`11521`/`12721`), and `NotFoundPage` (`11403`/`11462`).
- **Console & Cards**: `AgentList` card headers navigate to `AgentDetail`; primary card CTAs open `ChatConsoleModal` (`13921`/`14697`) or `AgentLifecycleModals` (`14081`/`14857`); card footer/toolbar triggers open `AgentSettingsModal` (`14559`/`15335`), `CrashlyticsModal` (`14435`/`15211`), `DatabaseModal` (`14321`/`15097`), and `CookiesModal` (`14222`/`14998`).
- **Analytics 5-Tab Switcher**: Cross-tab click interactions with `preserveScroll: true` connect all 5 tabs (`Overview`, `Realtime`, `Events & API`, `Users & BA`, `SDK & Keys`) independently in Dark (`11521, 12521, 12262, 11951, 11761`) and Light (`12721, 13721, 13462, 13151, 12961`), plus Back to `AgentList` and footer modal triggers.
- **Modals & Keyboard Shortcuts**: Close buttons, Cancel/Save/Sync/Resolve actions, and `keyPress("Escape")` execute `back` (`slideOut` / `dissolve`), while `keyPress("Shift+T")` switches bi-directionally between every paired Dark and Light screen across all 15 screen pairs (and `Crumb L4` on Dark `CrashlyticsModal` `14552` jumps directly to `13921` `ChatConsoleModal`).

### 2. Unified Mobile Prototype (`10670` — 30 Screens, `282` Interactions)
- **Device, Scroll & Layout**: `iPhone 14` (`390×844` portrait, `#09070C`), `overflow: "vertical"` applied across all 28 tall Mobile frames (`900px–1120px`; `overflow: "none"` on `844px` `NotFoundPage`), arranged in a 6-row grid (`y = 0, 1280, 2500` Dark; `y = 3900, 5180, 6400` Light), direct Present link `figcraft://present/15473`.
- **Full Touch Flows**:
  - `Mobile Landing` (`15473` Dark / `15539` Light) -> `AgentListPage` (`15605` / `15711`), `AgentDetailPage` (`15817` / `15904`), `Analytics Overview` (`16079` / `17166`), `ChatConsoleModal` (`17291` / `17748`), and `NotFoundPage` (`15991` / `16035`).
  - `AgentList` & `AgentDetail`: Card Headers -> `AgentDetail`; primary CTAs & Settings/Migrate/Trash/8 Config Cards -> respective Mobile modals (`ChatConsoleModal`, `AgentSettingsModal`, `AgentLifecycleModals`, `CrashlyticsModal`, `DatabaseModal`); `Mobile Menu Hamburger` & `Soc Metrics` -> `Analytics Overview`.
  - `Analytics` 10-Screen Tab Bar (`Mobile Tabs Row 1` & `Row 2`): Cross-tab navigation across all 5 Dark (`16079, 16565, 16448, 16316, 16204`) and 5 Light (`17166, 17046, 16929, 16797, 16685`) views with `preserveScroll: true`, Back buttons -> `AgentList`, and footer/action modal triggers.
  - `Modals` 12-Screen Bottom Sheets (`17291..18110`): `Mobile Close Btn`, `Mobile Sec Btn`, `Mobile Pri Btn`, and `keyPress("Escape")` dismiss cleanly via `back` (`slideOut bottom`), `Mobile Brand Left` returns to `AgentList`, and `keyPress("Shift+T")` switches bi-directionally between Dark and Light modes on all 30 screens.

---

## ✅ Verification Evidence
1. **Stale Cross-Page Clone Scan (`inspect_document` depth `15`)**:
   - Fixed residual cloned `Crumb L4` (`14552`) link on `10669` (`8351 -> 13921`); final verification reported `BAD: []` on both `10669` (`281` interactions across `30` frames) and `10670` (`282` interactions across `30` frames).
2. **HTML Prototype Export Dry-Run (`file.exportPrototypeHtml` across all 6 pages)**:
   - `10669` (`▶ Prototype — Desktop`): `frames: 30`, `bytes: 11,449,720`, zero broken/cross-page link warnings (expected HTML-only notices for transitions/keyPress only).
   - `10670` (`▶ Prototype — Mobile`): `frames: 30`, `bytes: 4,736,052`, zero broken/cross-page link warnings.
   - `Page 1` (`4` frames), `Page 2` (`12` frames), `Page 3` (`20` frames), `Page 4` (`24` frames): all zero broken/cross-page link warnings.
   - All temporary `Hoshino-Backend/scratch/proto_*.html` export files were deleted cleanly after verification.
3. **Design Audit & Visual Inspection (`design.audit` + full-page `screenshot` maxSize `1600`)**:
   - `10669`: `0` high, `1` medium (`type.sizes`: intentional Page 1 display typography sizes `36, 52` alongside Core/Analytics/Modals `12, 14, 16, 28`), `79` low.
   - `10670`: `0` high, `1` medium (`type.sizes`: intentional `11, 12, 14, 16, 28, 36`), `68` low.
   - Inspected rendered overview PNGs for both `10669` and `10670`: all 60 Dark & Light cloned frames preserved exact variable mode bindings, sharp parallelogram aesthetic, and clean 6-row grid alignment.
4. **File Saved & Active State**:
   - Opening page set to `10669` (`▶ Prototype — Desktop`), active selection cleared, file saved to [designs/webui.figcraft](../../../designs/webui.figcraft) (`1,771,890` bytes, `dirty: false`).
5. **Present Links**:
   - Desktop: `figcraft://present/10671`
   - Mobile: `figcraft://present/15473`
