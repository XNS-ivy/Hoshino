---
tags: [memory, frontend, components, analytics, sdk]
aliases: [AnalyticsSdkTab]
updated: 2026-12-11
---

# `AnalyticsSdkTab`

> **Source Code**: [AnalyticsSdkTab.tsx](../../../../Hoshino-Frontend/src/components/analytics/AnalyticsSdkTab.tsx) (541 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/analytics/README|Analytics MOC]]

## Role & Architectural Scope
Manages registered Measurement Protocol apps & API keys (`analytics_apps`), generates integration snippets (`ts`, `node`, `curl`), and provides an interactive live Custom Event Playground.

## Props & Exports
- `AnalyticsSdkTabProps`: `{ apps: AnalyticsAppRecord[]; onRefreshApps: () => Promise<void>; onNotify: (type: "success" | "error", message: string) => void }`
- `export const AnalyticsSdkTab: React.FC<AnalyticsSdkTabProps>`

## Behavior
- Creates apps via `createAnalyticsApp(name, platform)`, enables/disables keys via `toggleAnalyticsApp(appId, !app.isActive)`, and deletes keys (with browser confirmation) via `deleteAnalyticsApp(appId)`.
- Copies API keys and integration snippets cleanly via `copyTextToClipboard()` ([[Hoshino-Frontend/utils/clipboard|clipboard.ts]]) with HTTP LAN `execCommand("copy")` fallback, notifying via `onNotify("error", ...)` only if both copy strategies fail.
- Dispatches test custom JSON payloads to `POST /api/analytics/collect` via `sendCustomAnalyticsEvent()` from [[Hoshino-Frontend/services/api|API Client]].
