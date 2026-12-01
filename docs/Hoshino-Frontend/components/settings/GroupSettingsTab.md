---
tags: [memory, frontend, components, settings, groups]
aliases: [GroupSettingsTab]
updated: 2026-12-01
---

# `GroupSettingsTab`

> **Source Code**: [GroupSettingsTab.tsx](../../../../Hoshino-Frontend/src/components/settings/GroupSettingsTab.tsx) (601 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/settings/README|Settings Tabs MOC]]

## Role & Architectural Scope
Lists registered WhatsApp groups for the agent, allowing inline prefix editing, manual group JID onboarding, bot/welcome/goodbye toggles, anti-spam cooldown overrides, and launching [[Hoshino-Frontend/components/settings/InGroupCommandModal|InGroupCommandModal]].

## Exports & Behavior
- `export interface GroupSettingsItem { agentId: string; jid: string; subject?: string | null; botEnabled: boolean; welcomeEnabled: boolean; goodbyeEnabled: boolean; customPrefix?: string | null; customizedCommandsCount?: number; cooldownEnabled?: boolean; cooldownWindowMinutes?: number | null; cooldownQuota?: number | null }`
- `GroupSettingsTabProps`: `{ agentId: string; groups: GroupSettingsItem[]; onUpdateGroupSettings; onShowToast; onRefreshGroups? }`
- Normalizes bare group IDs to `<jid>@g.us` in `handleAddGroupManually` and enables `botEnabled: true`.
- Supports inline custom prefix editing (`handleStartEditPrefix`, `handleSavePrefix`, `handleCancelEditPrefix`) and substring search over `jid` / `subject`.
