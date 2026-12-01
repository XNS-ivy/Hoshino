---
tags: [memory, frontend, components, dashboard]
aliases: [AgentGrid]
updated: 2026-12-01
---

# `AgentGrid`

> **Source Code**: [AgentGrid.tsx](../../../../Hoshino-Frontend/src/components/dashboard/AgentGrid.tsx) (109 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/dashboard/README|Dashboard Components MOC]]

## Role & Architectural Scope
Renders the WhatsApp Agent section header (including conditional `"Migrate Agent Data"` button when `agents.length >= 2`), empty-state onboarding prompt, and responsive CSS grid of [[Hoshino-Frontend/components/dashboard/AgentCard|AgentCard]] items.

## Exports
- `export const AgentGrid: React.FC<AgentGridProps>` — Forwards `onSelect`, `onOpenChat`, `onOpenSettings`, `onOpenMigrate`, `onReconnect`, `onDeleteConfirm`, and `onOpenCreateModal`.
