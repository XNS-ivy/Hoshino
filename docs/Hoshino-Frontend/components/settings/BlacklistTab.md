---
tags: [memory, frontend, components, settings, blacklist]
aliases: [BlacklistTab]
updated: 2026-12-01
---

# `BlacklistTab`

> **Source Code**: [BlacklistTab.tsx](../../../../Hoshino-Frontend/src/components/settings/BlacklistTab.tsx) (154 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/settings/README|Settings Tabs MOC]]

## Role & Architectural Scope
Displays and modifies per-agent blacklisted user JIDs/LIDs with optional moderation reasons.

## Exports & Props
- `export interface BlacklistItem { agentId: string; userJid: string; reason: string | null; createdAt: string }`
- `BlacklistTabProps`: `{ blacklist: BlacklistItem[]; contacts: ContactItem[]; onAddBlacklist: (userJid: string, reason?: string) => Promise<void>; onRemoveBlacklist: (userJid: string) => Promise<void> }`
- Integrates [[Hoshino-Frontend/components/settings/ContactSelector|ContactSelector]] and forwards mutations to [[Hoshino-Frontend/components/AgentSettingsModal|AgentSettingsModal]].
