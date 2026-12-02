---
tags: [memory, frontend, page, agent-detail]
aliases: [AgentDetailPage]
updated: 2026-12-01
---

# `AgentDetailPage`

> **Source Code**: [AgentDetailPage.tsx](../../../Hoshino-Frontend/src/pages/AgentDetailPage.tsx) (102 lines)
> **Directory MOC**: [[Hoshino-Frontend/pages/README|Pages MOC]]

## Role & Architectural Scope
Dedicated detail view at `/agents/:agentId` allowing direct navigation to a single WhatsApp agent's Live Chat Console or Settings dialog.

## Exports
- `export const AgentDetailPage: React.FC`

## Internal Logic
- Extracts `:agentId` via `useParams()` and queries `fetchAgents()` from [[Hoshino-Frontend/services/api|API Client]] to locate the matching `Agent`.
- Displays loading placeholder while fetching, an explicit **Failed to Load Agent** error fallback with Retry + [[Hoshino-Frontend/services/crashReporter|reportFrontendCrash]] telemetry on API errors, or an **Agent Not Found** card when missing.
- Shows **Open Live Chat** when `agent.status === "connected"` (opening [[Hoshino-Frontend/components/ChatConsoleModal|ChatConsoleModal]]) and **Open Settings** (opening [[Hoshino-Frontend/components/AgentSettingsModal|AgentSettingsModal]]).
