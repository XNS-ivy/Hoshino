---
tags: [memory, frontend, components, analytics, users, retention]
aliases: [AnalyticsUsersRetentionTab]
updated: 2026-12-01
---

# `AnalyticsUsersRetentionTab`

> **Source Code**: [AnalyticsUsersRetentionTab.tsx](../../../../Hoshino-Frontend/src/components/analytics/AnalyticsUsersRetentionTab.tsx) (375 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/analytics/README|Analytics MOC]]

## Role & Architectural Scope
Displays engagement metrics (DAU/WAU/MAU & Stickiness %), a 7×24 activity heatmap, 7-day cohort retention matrix, Blue Archive Sensei economy telemetry, and top active users/groups.

## Props & Helpers
- `AnalyticsUsersRetentionTabProps`: `{ users: AnalyticsUsersRetention | null; blueArchive: AnalyticsBlueArchiveStats | null }`
- Internal color scales: `heatColor(ratio: number): string`, `cohortColor(rate: number): string`.
- `export const AnalyticsUsersRetentionTab: React.FC<AnalyticsUsersRetentionTabProps>`

## Behavior
- Indexes `users.activityHeatmap` into a `(dayOfWeek-hour) -> count` lookup using `DAY_LABELS` from [[Hoshino-Frontend/components/analytics/analyticsHelpers|analyticsHelpers]].
- Renders KPI cards (`DAU (24h)`, `WAU (7d)`, `MAU (30d)`, `Stickiness (DAU/MAU)`, `New / Returning`, `Known Profiles`), 7×24 activity grid, cohort retention table, and `blueArchive` gameplay activity stats.
