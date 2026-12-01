---
tags: [memory, frontend, page, analytics]
aliases: [AnalyticsPage]
updated: 2026-12-01
---

# `AnalyticsPage`

> **Source Code**: [AnalyticsPage.tsx](../../../Hoshino-Frontend/src/pages/AnalyticsPage.tsx) (30 lines)
> **Directory MOC**: [[Hoshino-Frontend/pages/README|Pages MOC]]

## Role & Architectural Scope
Full-viewport page container routed at `/analytics` hosting [[Hoshino-Frontend/components/analytics/AnalyticsDashboard|AnalyticsDashboard]] in `"page"` mode.

## Exports
- `export const AnalyticsPage: React.FC`

## Behavior
- Renders `<AnalyticsDashboard mode="page" onBackToHome={() => navigate("/")} />` inside a centered `glass-panel` container (`maxWidth: 1360px`).
