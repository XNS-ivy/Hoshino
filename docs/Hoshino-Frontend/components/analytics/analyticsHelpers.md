---
tags: [memory, frontend, components, analytics, helpers]
aliases: [analyticsHelpers]
updated: 2026-12-09
---

# `analyticsHelpers.ts`

> **Source Code**: [analyticsHelpers.ts](../../../../Hoshino-Frontend/src/components/analytics/analyticsHelpers.ts)
> **Directory MOC**: [[Hoshino-Frontend/components/analytics/README|Analytics MOC]]

## Role & Architectural Scope
Provides semantic token color maps, Sakura heatmap/cohort cell color helpers, and formatting utilities shared across all [[Hoshino-Frontend/components/analytics/README|Frontend Analytics Components]].

## Exports
- `PLATFORM_COLORS: Record<string, string>`: Maps `"whatsapp"`, `"frontend"`, `"backend"`, `"http"`, and `"external"` to CSS theme variables.
- `CATEGORY_COLORS: Record<string, string>`: Maps `"whatsapp"`, `"command"`, `"game"`, `"web"`, `"http"`, `"system"`, and `"custom"` to CSS theme variables.
- `getHeatmapCellColor(ratio: number): string`: Computes Sakura Pink heatmap cell intensity for the 7×24 activity grid.
- `getCohortCellColor(rate: number): string`: Computes Lavender/Sakura/Green retention rate fill for cohort cells.
- `DAY_LABELS: string[]`: `["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]`.
- `formatCompact(value: number): string`: Formats millions (`1.0M`), ten-thousands+ (`10.0K`), or locale string.
- `formatMs(ms: number | null | undefined): string`: Renders `"—"` when nullish/NaN, `< 1000ms` as integer ms, or `>= 1000ms` as seconds (`"1.25s"`).
- `formatRelativeTime(iso: string): string`: Converts ISO timestamp into `"just now"`, `"Xs ago"`, `"Xm ago"`, `"Xh ago"`, or `"Xd ago"`.
- `shortenJid(jid: string | null | undefined): string`: Strips `@s.whatsapp.net` / `@g.us` and replaces `@lid` with `" (LID)"` (or `"anonymous"` if nullish).
