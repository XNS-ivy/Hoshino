---
tags: [memory, frontend, components, analytics, events, commands]
aliases: [AnalyticsEventsCommandsTab]
updated: 2026-12-01
---

# `AnalyticsEventsCommandsTab`

> **Source Code**: [AnalyticsEventsCommandsTab.tsx](../../../../Hoshino-Frontend/src/components/analytics/AnalyticsEventsCommandsTab.tsx) (444 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/analytics/README|Analytics MOC]]

## Role & Architectural Scope
Renders command performance leaderboards, anti-spam funnels, searchable custom/system event catalogs with parameter distributions, and Backend HTTP endpoint latency statistics.

## Props & Exports
- `AnalyticsEventsCommandsTabProps`: `{ events: AnalyticsEventSummary[]; commands: AnalyticsCommandStats | null; httpStats: AnalyticsHttpStats | null; filters: AnalyticsFilterParams }`
- `export const AnalyticsEventsCommandsTab: React.FC<AnalyticsEventsCommandsTabProps>`

## Behavior
- Displays **Top WhatsApp Commands Leaderboard** (`executions`, `uniqueUsers`, success rate, Avg/P95 latency) alongside the **Anti-Spam Funnel** (`antiSpamFunnel`).
- Filters `events` by substring search (`eventName`, `category`, `platform`).
- Automatically loads detailed parameter breakdowns for the selected (or first) event via `fetchAnalyticsEventDetail(activeEventName, filters)` from [[Hoshino-Frontend/services/api|API Client]].
- Displays `httpStats` HTTP status breakdown and route latency metrics.
