---
tags: [memory, frontend, components, modals, migration]
aliases: [MigrateAgentModal]
updated: 2026-12-01
---

# `MigrateAgentModal`

> **Source Code**: [MigrateAgentModal.tsx](../../../../Hoshino-Frontend/src/components/modals/MigrateAgentModal.tsx) (994 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/modals/README|Modals MOC]]

## Role & Architectural Scope
Interactive wizard for migrating PostgreSQL data between two agents with live table-count previews and transactional conflict/transfer controls.

## Props, Constants & State
- `MigrateAgentModalProps`: `{ isOpen: boolean; agents: Agent[]; initialSourceAgentId?: string | null; onClose: () => void; onMigrated: () => Promise<void> | void }`
- `TABLE_LABELS`: Human-readable mapping covering `agent_config`, `agent_bluearchive_settings`, `agent_owners`, `agent_blacklists`, `agent_autodeletes`, `agent_group_settings`, `agent_command_toggles`, `agent_group_commands`, `sensei_profiles`, `sensei_students`, `sensei_inventory`, `sensei_raid_records`, `sensei_bonds`, `chats`, and `messages`.
- Configures `categories` (`settings`, `blueArchive`, `chats`), `conflictMode` (`"overwrite" | "merge"`), `transferMode` (`"copy" | "move"`), and optional `deleteSourceAgent`.
- Calls `fetchMigrationPreview(sourceAgentId, targetAgentId)` and `migrateAgentDatabase(...)` from [[Hoshino-Frontend/services/api|API Client]], then invokes `onMigrated()` on completion.
