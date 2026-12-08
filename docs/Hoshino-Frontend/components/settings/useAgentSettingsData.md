---
tags: [memory, frontend, components, settings, hooks]
aliases: [useAgentSettingsData]
updated: 2026-12-09
---

# `useAgentSettingsData`

> **Source Code**: [useAgentSettingsData.ts](../../../../Hoshino-Frontend/src/components/settings/useAgentSettingsData.ts)
> **Directory MOC**: [[Hoshino-Frontend/components/settings/README|Settings Tabs MOC]]

## Role & Architectural Scope
Custom React hook extracted from [[Hoshino-Frontend/components/AgentSettingsModal|AgentSettingsModal]] encapsulating asynchronous per-tab data loading, contact preloading, toast feedback state, and optimistic CRUD handlers for owners, blacklist, auto-delete, global commands, and group settings.

## Exports
- `export interface SettingsToast { type: "success" | "error"; message: string }`
- `export function useAgentSettingsData(agentId: string, activeTab: AgentSettingsTabId)`
