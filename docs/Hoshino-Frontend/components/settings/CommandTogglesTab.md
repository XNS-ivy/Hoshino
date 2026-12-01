---
tags: [memory, frontend, components, settings, commands]
aliases: [CommandTogglesTab]
updated: 2026-12-01
---

# `CommandTogglesTab`

> **Source Code**: [CommandTogglesTab.tsx](../../../../Hoshino-Frontend/src/components/settings/CommandTogglesTab.tsx) (180 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/settings/README|Settings Tabs MOC]]

## Role & Architectural Scope
Provides searchable global enable/disable toggles across all loaded bot commands for the selected agent, with an optional shortcut linking into per-group overrides.

## Exports & Props
- `export interface CommandToggleItem { name: string; aliases: string[]; category: string; description?: string; access: string; needAdminRegisterThisCommand: boolean; status: "enabled" | "disabled" }`
- `CommandTogglesTabProps`: `{ commands: CommandToggleItem[]; onToggleCommand: (name: string, status: "enabled" | "disabled") => Promise<void>; onNavigateToGroups?: () => void }`
- Filters `commands` by substring against `name`, `category`, and `description`.
