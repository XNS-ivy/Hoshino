---
tags: [memory, frontend, router, app]
aliases: [App, App.tsx]
updated: 2026-12-09
---

# `App.tsx`

> **Source Code**: [App.tsx](../../Hoshino-Frontend/src/App.tsx)
> **Parent Index**: [[Hoshino-Frontend/README|Frontend Root MOC]]

## Role & Architectural Scope
Configures client-side React Router routes, mounts global `useGlobalThemeShortcut()` (`Shift+T`), and attaches `RouteAnalyticsTracker` so every route transition emits telemetry into [[Hoshino-Frontend/services/analyticsTracker|AnalyticsTracker]].

## Routes & Helpers
- `/` → [[Hoshino-Frontend/pages/LandingPage|LandingPage]]
- `/console` → [[Hoshino-Frontend/pages/AgentListPage|AgentListPage]]
- `/console/agents/:agentId` → [[Hoshino-Frontend/pages/AgentDetailPage|AgentDetailPage]]
- `/agents/:agentId` → `LegacyAgentRedirect` forwarding cleanly to `/console/agents/:agentId`
- `/analytics` → [[Hoshino-Frontend/pages/AnalyticsPage|AnalyticsPage]]
- `*` → [[Hoshino-Frontend/pages/NotFoundPage|NotFoundPage]]
