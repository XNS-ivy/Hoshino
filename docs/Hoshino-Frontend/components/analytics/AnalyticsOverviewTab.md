---
tags: [memory, frontend, components, analytics]
aliases: [AnalyticsOverviewTab]
updated: 2026-12-01
---

# `AnalyticsOverviewTab`

> **Source Code**: [AnalyticsOverviewTab.tsx](../../../../Hoshino-Frontend/src/components/analytics/AnalyticsOverviewTab.tsx) (343 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/analytics/README|Analytics MOC]]

## Role & Architectural Scope
Renders the high-level Overview tab inside [[Hoshino-Frontend/components/analytics/AnalyticsDashboard|AnalyticsDashboard]].

## Props & Exports
- `AnalyticsOverviewTabProps`: `{ overview: AnalyticsOverview | null; loading: boolean }`
- `export const AnalyticsOverviewTab: React.FC<AnalyticsOverviewTabProps>`

## Rendered Sections
- Loading and empty-state feedback placeholders.
- Primary KPI grid: **Active Users (30m)** (with DAU/WAU/MAU subtitle), **Total Events**, **Active Users (range)** (new vs returning split), **Commands Executed**, command latency/success rate, stickiness %, and WhatsApp In/Out counts.
- Normalized time-series visualization (`maxEvents`, `maxUsers`), platform/category color bars (using `PLATFORM_COLORS`, `CATEGORY_COLORS`), and multi-agent telemetry comparison using helpers from [[Hoshino-Frontend/components/analytics/analyticsHelpers|analyticsHelpers]].
