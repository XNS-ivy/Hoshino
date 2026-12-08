---
tags: [memory, frontend, page, agent-list]
aliases: [AgentListPage]
updated: 2026-12-09
---

# `AgentListPage`

> **Source Code**: [AgentListPage.tsx](../../../Hoshino-Frontend/src/pages/AgentListPage.tsx) (225 lines)
> **Directory MOC**: [[Hoshino-Frontend/pages/README|Pages MOC]]

## Role & Architectural Scope
Primary multi-tenant console mounted at `/console` (framed with [[Hoshino-Frontend/components/ui/README|BlueprintBackground & SiteFooter]]). Polls agents, open crash count, 30-minute active analytics users, and cookies every 3 seconds while orchestrating dashboard modals and live session dialogs.

## Exports
- `export const AgentListPage: React.FC`

## Internal State & Behavior
- Polls `fetchAgents()`, `fetchCrashlyticsSummary()`, `fetchAnalyticsRealtime()`, and `fetchCookies()` concurrently via `applyDashboardSnapshot()` on mount (async effect fetch with cancellation flag) and every `3000ms` (plus explicit `loadAgents()` callback for user refreshes/mutations), updating `isBackendOnline`, `openCrashCount`, `realtimeUsers30m`, and `cookieCount`.
- Keeps `selectedAgent` synchronized across auto-polling refreshes via `selectedAgentIdRef`.
- Emits `logAnalyticsEvent("modal_open", { modal })` via [[Hoshino-Frontend/services/analyticsTracker|AnalyticsTracker]] when opening `CreateAgentModal`, `DatabaseModal`, `CookiesModal`, `CrashlyticsModal`, or `AnalyticsModal`.
- Renders [[Hoshino-Frontend/components/dashboard/Navbar|Navbar]], [[Hoshino-Frontend/components/dashboard/MetricsSummary|MetricsSummary]], [[Hoshino-Frontend/components/dashboard/AgentGrid|AgentGrid]], all modals under [[Hoshino-Frontend/components/modals/README|modals/]], [[Hoshino-Frontend/components/ChatConsoleModal|ChatConsoleModal]], and [[Hoshino-Frontend/components/AgentSettingsModal|AgentSettingsModal]].

## Error Handling
- Marks `isBackendOnline = false` if `fetchAgents()` throws, while swallowing non-fatal summary polling failures cleanly.
- Displays non-blocking sharp `ToastBanner` notifications on reconnect/delete success or failure.
