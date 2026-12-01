---
tags: [memory, frontend, components, dashboard]
aliases: [AgentCard]
updated: 2026-12-01
---

# `AgentCard`

> **Source Code**: [AgentCard.tsx](../../../../Hoshino-Frontend/src/components/dashboard/AgentCard.tsx) (197 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/dashboard/README|Dashboard Components MOC]]

## Role & Architectural Scope
Individual agent instance card displaying connection status, attached phone number, last update timestamp, conditional authentication CTA (`View Login Code`), and instance management actions.

## Props & Exports
- `AgentCardProps`: `{ agent: Agent; onSelect; onOpenChat; onOpenSettings; onOpenMigrate; onReconnect; onDeleteConfirm }`
- `export const AgentCard: React.FC<AgentCardProps>`

## Behavior
- Displays `"pairing_code"` / `"qr_code"` prompt box invoking `onSelect(agent)` to open [[Hoshino-Frontend/components/modals/AuthModal|AuthModal]].
- Shows **Chat** button only when `agent.status === "connected"`.
- Always provides **Settings**, **Migrate**, **Reconnect**, and **Delete** action buttons.
