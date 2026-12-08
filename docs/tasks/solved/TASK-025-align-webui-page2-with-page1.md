---
id: TASK-025
status: solved
tags: [task, solved, figcraft, design, frontend]
aliases: [TASK-025, Align Page 2 Core Pages with Page 1]
created: 2026-12-08
updated: 2026-12-08
---

# ✅ `TASK-025`: Align `webui.figcraft` Page 2 Core Pages With Page 1 Design System

> **Status**: ✅ Solved — Awaiting User Verification
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Scope
Aligned all 12 screens on **Page 2 — Core Pages** (`AgentListPage`, `AgentDetailPage`, and `NotFoundPage` across Desktop Dark/Light and Mobile Dark/Light) in [designs/webui.figcraft](../../../designs/webui.figcraft) with the **Hoshino Sharp Parallelogram System** and **Blueprint VFX** aesthetic established on **Page 1**.

## 🧩 Related Modules
- [designs/webui.figcraft](../../../designs/webui.figcraft)
- [[architecture/figcraft-mcp|FigCraft MCP Reference]]
- [[file_registry/02_DESIGNS_CI_AND_CONFIGS|Designs, CI/CD & Configs Registry]]
- [[Hoshino-Frontend/pages/README|Frontend Pages MOC]]

## ✅ Implemented Changes
- **Global Blueprint VFX Parity**:
  - Desktop (`1440x900`): Aligned `Blueprint Hairline Axes` (`x=88, 720, 1352`; `y=112, 450, 788`), duplicated Page 1 `Blueprint Crosshair Matrix` and `Diagonal Accent Wireframe`, updated `Corner Reticle Brackets` (`opacity: 0.45` with left/right ruler ticks), added `Blueprint Coordinate Label` (`SEC-07 // AGENTS-CONSOLE`, `SEC-07 // AGENT-DETAIL`, `SEC-07 // ROUTE-404`), and stripped stray `#D9D9D9` vector fills.
  - Mobile (`390px`): Aligned `Blueprint Hairline Axes` (`x=24, 195, 366`; `y=84` & bottom axis), updated `Corner Reticle Brackets` (`opacity: 0.45`), expanded `AgentListPage Mobile Dark`/`Light` to `390x1120` to accommodate header + metrics + 3 cards + mobile footer cleanly, and removed stray vector fills.
- **Navbar, Eyebrow & Footer Parity**:
  - Replaced boxed headers on `AgentListPage` (Desktop & Mobile) with borderless Page 1-style navbars sitting above the top blueprint axis (`Hoshino Halo Mark`, `HOSHINO`, pink `/` separators, slanted `Online` chip, and slanted `Add Agent` CTA; Mobile `Logo Parallelogram` + `HOSHINO` + `Add Agent` + 3-line slanted hamburger).
  - Added borderless Page 1-style headers on `AgentDetailPage` (slanted `Back to Dashboard` + Halo mark / `AGENT DETAIL`) and `NotFoundPage` (`HOSHINO / SYSTEM` + slanted `404 // ROUTE ERROR` chip).
  - Added Page 1 `Footer` (Desktop) and `Mobile Footer` (Mobile) cleanly below the bottom blueprint axis across `AgentListPage`, `AgentDetailPage`, and Mobile `NotFoundPage`.
  - Added Page 1 numbered parallelogram `Eyebrow Tag` (`02`, `03`, `404`) and `Accent Slash Trio` markers.
- **Parallelogram UI System & Bugfixes**:
  - Converted rectangular avatars, status badges (`Connected`, `QR Code`, `Disconnected`), primary/secondary CTAs, and Desktop card footer actions (`Settings`, `Migrate`, `Delete`) into matching slanted parallelograms (`~14–15°` skew) with Page 1 drop shadows (`#00000059` primary CTAs, `#2D162414` Light cards, `#2D16241F` Light secondary CTAs).
  - Restored missing `56x4` slanted accent bars on `AgentListPage Mobile` 2x2 metric cards and slanted `NotFound Top Blade` / `NotFound Accent Divider` on `NotFoundPage Mobile`, plus high-contrast `#DC2626` trash icons on Mobile Light cards.
  - Fixed `AgentDetailPage` Desktop truncation (`agent_hoshino   +62 812-3456-`) by disabling clip bounds and configuring `Identity Title Stack` (`clip: false`, `sizingH: "hug"`) and `Agent Meta Line` (`agent_hoshino  //  +62 812-3456-7890`).
  - Snapped all Page 2 auto-layout container gaps to the `4px` grid.

## 🛡️ Verification Results
- Visually inspected every updated frame (`300`, `760`, `550`, `1060`, `636`, `1125`, `1142`, `1321`, `1143`, `1405`, `1144`, `1165`) and full-page Page 2 overview via FigCraft `screenshot` (`maxSize: 1600`).
- Executed FigCraft `design.audit` (`scope: "page"` across `1121` Page 2 nodes): **Score `93.0`**, **`0` high**, **`0` medium**, **`15` low** (`token.hardcoded-number` padding/gap decision notices), `truncated: false`.
- Saved [designs/webui.figcraft](../../../designs/webui.figcraft) (`844,288` bytes) cleanly to disk.
