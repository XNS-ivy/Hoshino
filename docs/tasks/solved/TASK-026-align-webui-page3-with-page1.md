---
id: TASK-026
status: solved
tags: [task, solved, figcraft, design, analytics]
aliases: [TASK-026, Align Page 3 Analytics Page with Page 1]
created: 2026-12-08
updated: 2026-12-08
---

# ✅ `TASK-026`: Align `webui.figcraft` Page 3 Analytics Page With Page 1 Design System

> **Status**: ✅ Solved — Awaiting User Verification
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Scope
Aligned both Desktop screens on **Page 3 — Analytics Page** (`AnalyticsPage Dark (1440x1024)` and `AnalyticsPage Light (1440x1024)`) in [designs/webui.figcraft](../../../designs/webui.figcraft) with the **Hoshino Sharp Parallelogram System**, **Blueprint VFX**, and Light-mode accessibility standards from **Page 1** and **Page 2**.

## 🧩 Related Modules
- [designs/webui.figcraft](../../../designs/webui.figcraft)
- [[architecture/figcraft-mcp|FigCraft MCP Reference]]
- [[file_registry/02_DESIGNS_CI_AND_CONFIGS|Designs, CI/CD & Configs Registry]]
- [[Hoshino-Frontend/pages/AnalyticsPage|AnalyticsPage.tsx]]
- [[Hoshino-Frontend/components/analytics/README|Analytics Components MOC]]

## ✅ Implemented Changes
- **Global Blueprint VFX & Grid Alignment (`1440x1024`)**:
  - Updated margins to `[36, 88, 36, 88]` (`1264px` content width matching Page 1 & Page 2), aligned `Blueprint Hairline Axes` (`x = 88, 720, 1352`; `y = 112, 512, 912`), duplicated `Blueprint Crosshair Matrix` & `Diagonal Accent Wireframe`, added left/right ruler ticks to `Corner Reticle Brackets` (`opacity: 0.45`), added `SEC-07 // ANALYTICS-ENGINE` at `(96, 124)`, and cleared stray vector fills.
- **Borderless Header, Eyebrow Row & Footer Parity**:
  - Converted boxed `Analytics Top Header` into a borderless `48px` header above `y = 112` with slanted `Back`, `Hoshino Halo Mark`, `HOSHINO / ANALYTICS`, slanted `Self-Hosted` chip, and slanted right action buttons (`Test Event`, `CSV`, `JSON`, `Purge`, `Refresh`).
  - Added numbered `Eyebrow Tag` (`04 | TELEMETRY ENGINE  //  SELF-HOSTED ANALYTICS`) paired with the descriptive subtitle inside `Analytics Main Content`, and appended Page 1 `Footer` below `y = 912`.
- **Parallelogram Controls, Charts & Grid Discipline**:
  - Converted all 5 analytics tabs (`Overview`, `Realtime (30m)`, `Events & API`, `Users & BA`, `SDK & Keys`) and 3 global filter pills (`Range: 7d`, `All Agents`, `All Platforms`) to slanted parallelograms (`~14–15°` skew).
  - Added `44x4` slanted accent blades across all 6 KPI cards, slanted `Analytics Brand Emblem` & legend swatch in `Activity & Engagement Trend (Daily UTC)`, `40x4` slanted header blades on the 3 equal-height breakdown cards, Light-mode elevation drop shadows, unified typography sizes (`12`, `14`, `16`, `28`), and `4px`-grid spacing (`0` off-grid gaps/paddings).
- **Light-Mode WCAG Contrast Remediation**:
  - Replaced low-contrast Light-mode green `#34D399` and yellow `#FBBF24` with `#047857` (emerald), `#B45309` (amber), and `#B91C1C` / `#DC2626` (danger red) across `SelfHosted Badge`, `Purge`, KPI values (`KPI1`, `KPI4 Sub`, `KPI5`, `KPI6`), `Plat API`, `Cat BA`, and `MultiAgent Telemetry`.

## 🛡️ Verification Results
- Visually inspected `AnalyticsPage Dark` (`1533`), `AnalyticsPage Light` (`1718`), and the full Page 3 overview via `screenshot` (`maxSize: 1600`).
- Executed FigCraft `design.audit` (`scope: "page"` across `481` Page 3 nodes): **Score `100.0`**, **`0` high**, **`0` medium**, **`0` low** (`findings: []`, `truncated: false`).
- Saved [designs/webui.figcraft](../../../designs/webui.figcraft) (`850,887` bytes) to disk.
