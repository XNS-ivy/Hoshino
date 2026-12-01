---
tags: [memory, frontend, components, settings, owners, rbac]
aliases: [OwnersTab]
updated: 2026-12-01
---

# `OwnersTab`

> **Source Code**: [OwnersTab.tsx](../../../../Hoshino-Frontend/src/components/settings/OwnersTab.tsx) (152 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/settings/README|Settings Tabs MOC]]

## Role & Architectural Scope
Configures RBAC elevated accounts (`"owner"` or `"master"`) authorized to invoke owner-restricted commands on an agent.

## Exports & Props
- `export interface OwnerItem { agentId: string; userJid: string; role: string; createdAt: string }`
- `OwnersTabProps`: `{ owners: OwnerItem[]; contacts: ContactItem[]; onAddOwner: (userJid: string, role: string) => Promise<void>; onRemoveOwner: (userJid: string) => Promise<void> }`
- Integrates [[Hoshino-Frontend/components/settings/ContactSelector|ContactSelector]] for populating `newOwnerJid` alongside role selector (`owner` | `master`).
