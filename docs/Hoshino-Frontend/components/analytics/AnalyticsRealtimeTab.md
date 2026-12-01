---
tags: [memory, frontend, components, analytics, realtime]
aliases: [AnalyticsRealtimeTab]
updated: 2026-12-01
---

# `AnalyticsRealtimeTab`

> **Source Code**: [AnalyticsRealtimeTab.tsx](../../../../Hoshino-Frontend/src/components/analytics/AnalyticsRealtimeTab.tsx) (353 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/analytics/README|Analytics MOC]]

## Role & Architectural Scope
Provides the Firebase-style Realtime (30-minute window) telemetry view and live **DebugView** payload inspector.

## Props & Exports
- `AnalyticsRealtimeTabProps`: `{ realtime: AnalyticsRealtime | null; autoRefresh: boolean; onToggleAutoRefresh: () => void }`
- `export const AnalyticsRealtimeTab: React.FC<AnalyticsRealtimeTabProps>`

## Behavior
- Displays `"USERS IN LAST 30 MINUTES"`, `events30m`, `eventsPerMinute`, and `Live (5s)` / `Paused` auto-refresh toggle button.
- Visualizes per-minute activity bars (`realtime.perMinuteTrend`), platform breakdown badges (`PLATFORM_COLORS`), active agents, and live event stream (`realtime.liveFeed`).
- Tracks `selectedEvent` state (defaulting to `realtime.liveFeed[0]`) for inspecting raw event fields and JSON parameters in the DebugView detail pane.
