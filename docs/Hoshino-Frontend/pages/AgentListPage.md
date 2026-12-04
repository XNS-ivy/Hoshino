---
tags: [memory, frontend, page, agent-list]
aliases: [AgentListPage]
updated: 2026-12-04
---

# `AgentListPage`

> **Source Code**: [AgentListPage.tsx](../../../Hoshino-Frontend/src/pages/AgentListPage.tsx) (225 lines)
> **Directory MOC**: [[Hoshino-Frontend/pages/README|Pages MOC]]

## Role & Architectural Scope
Primary dashboard mounted at `/`. Polls agents, open crash count, and 30-minute active analytics users every 3 seconds and orchestrates dashboard modals and live session dialogs.

## Exports
- `export const AgentListPage: React.FC`

## Internal State & Behavior
- Polls `fetchAgents()`, `fetchCrashlyticsSummary()`, `fetchAnalyticsRealtime()`, and `fetchCookies()` concurrently in `loadAgents` on mount and every `3000ms`, updating `isBackendOnline`, `openCrashCount`, `realtimeUsers30m`, and `cookieCount`.
- Keeps `selectedAgent` synchronized across auto-polling refreshes via `selectedAgentIdRef`.
- Emits `logAnalyticsEvent("modal_open", { modal })` via [[Hoshino-Frontend/services/analyticsTracker|AnalyticsTracker]] when opening `CreateAgentModal`, `DatabaseModal`, `CookiesModal`, `CrashlyticsModal`, or `AnalyticsModal`.
- Renders [[Hoshino-Frontend/components/dashboard/Navbar|Navbar]], [[Hoshino-Frontend/components/dashboard/MetricsSummary|MetricsSummary]], [[Hoshino-Frontend/components/dashboard/AgentGrid|AgentGrid]], all modals under [[Hoshino-Frontend/components/modals/README|modals/]], [[Hoshino-Frontend/components/ChatConsoleModal|ChatConsoleModal]], and [[Hoshino-Frontend/components/AgentSettingsModal|AgentSettingsModal]].

## Error Handling
- Marks `isBackendOnline = false` if `fetchAgents()` throws, while swallowing non-fatal summary polling failures cleanly.
- Alerts user if `reconnectAgent` or `deleteAgent` fails.
