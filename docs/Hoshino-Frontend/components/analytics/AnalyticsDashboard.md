---
tags: [memory, frontend, components, analytics]
aliases: [AnalyticsDashboard]
updated: 2026-12-11
---

# `AnalyticsDashboard`

> **Source Code**: [AnalyticsDashboard.tsx](../../../../Hoshino-Frontend/src/components/analytics/AnalyticsDashboard.tsx)
> **Directory MOC**: [[Hoshino-Frontend/components/analytics/README|Analytics MOC]]

## Role & Architectural Scope
Shared 5-tab analytics shell rendered either inside [[Hoshino-Frontend/components/modals/AnalyticsModal|AnalyticsModal]] (`mode="modal"`) or [[Hoshino-Frontend/pages/AnalyticsPage|AnalyticsPage]] (`mode="page"`), using `currentColor` on active tab icons and `.analytics-filters-bar` responsive select controls.

## Props & Types
- `AnalyticsTab`: `"overview" | "realtime" | "events" | "users" | "sdk"`
- `AnalyticsDashboardProps`: `{ mode: "modal" | "page"; onClose?; onExpandFullPage?; onBackToHome?; onRealtimeCountChanged?: (activeUsers30m: number) => void }`
- `export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps>`

## State & Data Flow
- Global filter controls (`AnalyticsFilterParams`): `range` (`"24h" | "7d" | "30d" | "90d"`, default `"7d"`), `agentId`, `platform`, and `appId`.
- Loads `agents` and `analytics_apps` metadata on mount via `fetchAgents()` and `fetchAnalyticsApps()`.
- Per-tab fetching (`loadTabData`):
  - `"overview"`: `fetchAnalyticsOverview` + notifies `onRealtimeCountChanged`.
  - `"realtime"`: `fetchAnalyticsRealtime` + auto-polls silently every `5000ms` while `realtimeAutoRefresh` is true.
  - `"events"`: Concurrent `fetchAnalyticsEvents`, `fetchAnalyticsCommands`, and `fetchAnalyticsHttp`.
  - `"users"`: Concurrent `fetchAnalyticsUsers` and `fetchAnalyticsBlueArchive`.
  - `"sdk"`: `fetchAnalyticsApps`.
- Action toolbar supports `triggerTestAnalytics()`, export via `getAnalyticsExportUrl("json" | "csv", filters)`, and full PostgreSQL analytics purge (`clearAnalyticsEvents("all")` with confirmation).
