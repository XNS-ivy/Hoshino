---
tags: [memory, frontend, components, settings, autodelete]
aliases: [AutoDeleteTab]
updated: 2026-12-01
---

# `AutoDeleteTab`

> **Source Code**: [AutoDeleteTab.tsx](../../../../Hoshino-Frontend/src/components/settings/AutoDeleteTab.tsx) (325 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/settings/README|Settings Tabs MOC]]

## Role & Architectural Scope
Manages per-group (`groupJid`) and global (`*`) auto-delete target rules for an agent, reflecting the scoped `public.agent_autodeletes` model.

## Exports & Props
- `export interface AutoDeleteItem { agentId: string; jid?: string; userJid: string; createdAt: string; groupSubject?: string | null }`
- `AutoDeleteTabProps`: `{ autoDeleteList: AutoDeleteItem[]; contacts: ContactItem[]; groups?: GroupSettingsItem[]; onAddAutoDelete: (userJid: string, groupJid?: string) => Promise<void>; onRemoveAutoDelete: (userJid: string, groupJid?: string) => Promise<void> }`
- Supports scope filtering (`"all"`, `"*"` global, or specific group JID) and integrates [[Hoshino-Frontend/components/settings/ContactSelector|ContactSelector]].
