---
tags: [memory, frontend, components, modals, database]
aliases: [DatabaseRetentionPanel]
updated: 2026-12-09
---

# `DatabaseRetentionPanel`

> **Source Code**: [DatabaseRetentionPanel.tsx](../../../../Hoshino-Frontend/src/components/modals/DatabaseRetentionPanel.tsx)
> **Directory MOC**: [[Hoshino-Frontend/components/modals/README|Modals MOC]]

## Role & Architectural Scope
Extracted policy configuration cards for [[Hoshino-Frontend/components/modals/DatabaseModal|DatabaseModal]], managing message auto-prune toggles/retention, system log rotation/flush actions, analytics event retention, and the collapsible `./logs/*.log` breakdown list.

## Exports
- `export const DatabaseRetentionPanel: React.FC<DatabaseRetentionPanelProps>`
