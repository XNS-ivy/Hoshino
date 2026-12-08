---
tags: [memory, frontend, components, settings, modal]
aliases: [AgentSettingsModal]
updated: 2026-12-09
---

# `AgentSettingsModal`

> **Source Code**: [AgentSettingsModal.tsx](../../../Hoshino-Frontend/src/components/AgentSettingsModal.tsx) (268 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/README|Components MOC]] · **Tabs**: [[Hoshino-Frontend/components/settings/README|Settings Tabs MOC]]

## Role & Architectural Scope
Lean `ModalShell` orchestrator (`SEC-10 // AGENT SETTINGS`) using `SharpTabs` and delegating data loading + optimistic mutations to [[Hoshino-Frontend/components/settings/useAgentSettingsData|useAgentSettingsData]]. Configures an individual WhatsApp agent's general behavior, Blue Archive economy rules, Sensei profiles, RBAC owners, blacklist, scoped auto-delete rules, global command toggles, and group settings.

## Props & Types
- `AgentSettingsModalProps`: `{ agent: Agent; initialTab?: AgentSettingsTabId; onClose: () => void }`
- `export const AgentSettingsModal: React.FC<AgentSettingsModalProps>`

## State & Data Synchronization
- Loads saved contacts via `GET /api/agents/:id/contacts`.
- Fetches active tab state via `fetchTabData(tab, silent = false)` against `GET /api/agents/:id/:tab` (skipping `"general"` and `"bluearchive"`, which fetch and persist inside [[Hoshino-Backend/routes/agents|/api/agents/:id/settings]] and [[Hoshino-Frontend/components/settings/BlueArchiveSettingsTab|BlueArchiveSettingsTab]]).
- Optimistically updates state and falls back to silent reload on error for:
  - `handleAddOwner` / `handleRemoveOwner` (`POST` / `DELETE /owners`)
  - `handleAddBlacklist` / `handleRemoveBlacklist` (`POST` / `DELETE /blacklist`)
  - `handleAddAutoDelete` / `handleRemoveAutoDelete` (`POST` / `DELETE /autodelete`)
  - `handleToggleCommand` (`PATCH /commands/:commandName`)
  - `handleUpdateGroupSettings` (`PATCH /groups/:jid`)
- Displays toast feedback banner for 3000ms on success or error.
