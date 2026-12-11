---
tags: [memory, frontend, page, agent-detail]
aliases: [AgentDetailPage]
updated: 2026-12-11
---

# `AgentDetailPage`

> **Source Code**: [AgentDetailPage.tsx](../../../Hoshino-Frontend/src/pages/AgentDetailPage.tsx)
> **Directory MOC**: [[Hoshino-Frontend/pages/README|Pages MOC]]

## Role & Architectural Scope
Dedicated agent overview & configuration hub at `/console/agents/:agentId` featuring the responsive identity header bar (`Back` / `Back to Dashboard` + `ThemeToggle`), identity hero panel (`Open Live Chat`, `Open Settings` via `.agent-detail-actions`), plus a 2×4 grid of clickable module cards (`General`, `Blue Archive`, `Sensei Profile`, `Owners`, `Blacklist`, `AutoDelete`, `Commands`, `Groups`) opening [[Hoshino-Frontend/components/AgentSettingsModal|AgentSettingsModal]] directly on the selected tab.

## Exports
- `export const AgentDetailPage: React.FC`

## Internal Logic
- Extracts `:agentId` via `useParams()` and queries `fetchAgents()` from [[Hoshino-Frontend/services/api|API Client]].
- Displays loading panel, explicit **Failed to Load Agent** error fallback with Retry + [[Hoshino-Frontend/services/crashReporter|reportFrontendCrash]] telemetry, or **Agent Not Found** view.
- Launches [[Hoshino-Frontend/components/ChatConsoleModal|ChatConsoleModal]] when `agent.status === "connected"` and keyed `<AgentSettingsModal key={settingsInitialTab} initialTab={settingsInitialTab} />` when any module card or Settings CTA is clicked.
