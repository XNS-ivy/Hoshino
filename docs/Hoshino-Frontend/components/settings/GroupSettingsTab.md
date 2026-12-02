---
tags: [memory, frontend, components, settings, groups]
aliases: [GroupSettingsTab]
updated: 2026-12-02
---

# `GroupSettingsTab`

> **Source Code**: [GroupSettingsTab.tsx](../../../../Hoshino-Frontend/src/components/settings/GroupSettingsTab.tsx)
> **Directory MOC**: [[Hoshino-Frontend/components/settings/README|Settings Tabs MOC]]

## Role & Architectural Scope
Lists registered WhatsApp groups for the agent, allowing inline prefix editing, manual group JID onboarding, bot/welcome/goodbye/anti-spam/anti-link/anti-viewonce toggles, and launching [[Hoshino-Frontend/components/settings/InGroupCommandModal|InGroupCommandModal]].

## Exports & Behavior
- `export interface GroupSettingsItem { agentId: string; jid: string; subject?: string | null; botEnabled: boolean; welcomeEnabled: boolean; goodbyeEnabled: boolean; antiLinkEnabled?: boolean; antiViewOnceEnabled?: boolean; antiToxicEnabled?: boolean; customPrefix?: string | null; customizedCommandsCount?: number; cooldownEnabled?: boolean; cooldownWindowMinutes?: number | null; cooldownQuota?: number | null }`
- `GroupSettingsTabProps`: `{ agentId: string; groups: GroupSettingsItem[]; onUpdateGroupSettings; onShowToast; onRefreshGroups? }`
- Normalizes bare group IDs to `<jid>@g.us` in `handleAddGroupManually` and enables `botEnabled: true`.
- Renders group option toggles (`Welcome Msg`, `Goodbye Msg`, `Anti-Spam`, `Anti-Link`, `Anti-ViewOnce`, `Anti-Toxic`) and supports inline custom prefix editing (`handleStartEditPrefix`, `handleSavePrefix`, `handleCancelEditPrefix`) plus substring search over `jid` / `subject`.
