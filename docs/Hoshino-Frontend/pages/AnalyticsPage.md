---
tags: [memory, frontend, page, analytics]
aliases: [AnalyticsPage]
updated: 2026-12-11
---

# `AnalyticsPage`

> **Source Code**: [AnalyticsPage.tsx](../../../Hoshino-Frontend/src/pages/AnalyticsPage.tsx)
> **Directory MOC**: [[Hoshino-Frontend/pages/README|Pages MOC]]

## Role & Architectural Scope
Full-viewport page container routed at `/analytics` framed with [[Hoshino-Frontend/components/ui/README|BlueprintBackground & SiteFooter]] and hosting [[Hoshino-Frontend/components/analytics/AnalyticsDashboard|AnalyticsDashboard]] in `"page"` mode.

## Exports
- `export const AnalyticsPage: React.FC`

## Behavior
- Renders `<AnalyticsDashboard mode="page" onBackToHome={() => navigate("/console")} />` inside `.hoshino-shell` + `.sharp-panel.analytics-panel-shell` (responsive mobile padding).
