---
tags: [memory, frontend, router, app]
aliases: [App, App.tsx]
updated: 2026-12-01
---

# `App.tsx`

> **Source Code**: [App.tsx](../../Hoshino-Frontend/src/App.tsx) (29 lines)
> **Parent Index**: [[Hoshino-Frontend/README|Frontend Root MOC]]

## Role & Architectural Scope
Configures client-side React Router routes and mounts `RouteAnalyticsTracker` so every route transition emits telemetry into [[Hoshino-Frontend/services/analyticsTracker|AnalyticsTracker]].

## Components & Functions

### `RouteAnalyticsTracker()` (Internal, Lines 9–15)
- Reads current pathname via `useLocation()`.
- Triggers `trackPageView(location.pathname, document.title)` inside `useEffect` whenever `location.pathname` changes.
- Returns `null`.

### `export function App()` (Lines 17–29)
Mounts `<BrowserRouter>` wrapping `<RouteAnalyticsTracker />` and `<Routes>`:
- `/` → [[Hoshino-Frontend/pages/AgentListPage|AgentListPage]]
- `/agents/:agentId` → [[Hoshino-Frontend/pages/AgentDetailPage|AgentDetailPage]]
- `/analytics` → [[Hoshino-Frontend/pages/AnalyticsPage|AnalyticsPage]]
- `*` → [[Hoshino-Frontend/pages/NotFoundPage|NotFoundPage]]
