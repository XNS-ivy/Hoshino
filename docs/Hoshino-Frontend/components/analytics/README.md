---
tags: [memory, frontend, components, analytics, moc]
aliases: [Frontend Analytics Components MOC]
updated: 2026-12-01
---

# 📊 Frontend Analytics Components (`src/components/analytics/`)

> **Source Directory**: [Hoshino-Frontend/src/components/analytics](../../../../Hoshino-Frontend/src/components/analytics/)
> **Parent Index**: [[Hoshino-Frontend/components/README|Components MOC]] · **System Blueprint**: [[architecture/analytics|Analytics Architecture & Verification]]

| File | Responsibility | Memory Note | Source |
| :--- | :--- | :--- | :--- |
| `AnalyticsDashboard.tsx` | 5-tab analytics shell with global filters, export, purge & 5s Realtime poll | [[Hoshino-Frontend/components/analytics/AnalyticsDashboard\|AnalyticsDashboard]] | [AnalyticsDashboard.tsx](../../../../Hoshino-Frontend/src/components/analytics/AnalyticsDashboard.tsx) |
| `AnalyticsOverviewTab.tsx` | KPI strip, dual time-series, platform/category breakdown & agent comparison | [[Hoshino-Frontend/components/analytics/AnalyticsOverviewTab\|AnalyticsOverviewTab]] | [AnalyticsOverviewTab.tsx](../../../../Hoshino-Frontend/src/components/analytics/AnalyticsOverviewTab.tsx) |
| `AnalyticsRealtimeTab.tsx` | Live 30m user count, per-minute bars & interactive JSON DebugView feed | [[Hoshino-Frontend/components/analytics/AnalyticsRealtimeTab\|AnalyticsRealtimeTab]] | [AnalyticsRealtimeTab.tsx](../../../../Hoshino-Frontend/src/components/analytics/AnalyticsRealtimeTab.tsx) |
| `AnalyticsEventsCommandsTab.tsx` | WhatsApp commands leaderboard, anti-spam funnel, events catalog & HTTP stats | [[Hoshino-Frontend/components/analytics/AnalyticsEventsCommandsTab\|AnalyticsEventsCommandsTab]] | [AnalyticsEventsCommandsTab.tsx](../../../../Hoshino-Frontend/src/components/analytics/AnalyticsEventsCommandsTab.tsx) |
| `AnalyticsUsersRetentionTab.tsx` | DAU/WAU/MAU, 7x24 heatmap, cohort retention & Blue Archive Sensei telemetry | [[Hoshino-Frontend/components/analytics/AnalyticsUsersRetentionTab\|AnalyticsUsersRetentionTab]] | [AnalyticsUsersRetentionTab.tsx](../../../../Hoshino-Frontend/src/components/analytics/AnalyticsUsersRetentionTab.tsx) |
| `AnalyticsSdkTab.tsx` | Measurement Protocol app/API key CRUD, TS/Node/cURL snippets & event playground | [[Hoshino-Frontend/components/analytics/AnalyticsSdkTab\|AnalyticsSdkTab]] | [AnalyticsSdkTab.tsx](../../../../Hoshino-Frontend/src/components/analytics/AnalyticsSdkTab.tsx) |
| `analyticsHelpers.ts` | Platform/category color maps, compact/ms/relative-time formatters & JID shortener | [[Hoshino-Frontend/components/analytics/analyticsHelpers\|analyticsHelpers]] | [analyticsHelpers.ts](../../../../Hoshino-Frontend/src/components/analytics/analyticsHelpers.ts) |
