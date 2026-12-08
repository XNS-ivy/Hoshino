---
tags: [memory, frontend, components, modals, migration]
aliases: [MigrateAgentModal]
updated: 2026-12-09
---

# `MigrateAgentModal`

> **Source Code**: [MigrateAgentModal.tsx](../../../../Hoshino-Frontend/src/components/modals/MigrateAgentModal.tsx) (591 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/modals/README|Modals MOC]]

## Role & Architectural Scope
Interactive wizard wrapped in [[Hoshino-Frontend/components/ui/README|ModalShell]] (`SEC-14 // MIGRATION`) for migrating PostgreSQL data between two agents with live table-count previews, transactional conflict/transfer controls, and delegated category/result cards in [[Hoshino-Frontend/components/modals/MigrationSummaryCard|MigrationSummaryCard]].

## Props & State
- `MigrateAgentModalProps`: `{ isOpen: boolean; agents: Agent[]; initialSourceAgentId?: string | null; onClose: () => void; onMigrated: () => Promise<void> | void }`
- Tracks `previewState` keyed by `${sourceAgentId}=>${targetAgentId}` for race-free async preview derivation.
- Configures `categories` (`settings`, `blueArchive`, `chats`), `conflictMode` (`"overwrite" | "merge"`), `transferMode` (`"copy" | "move"`), and optional `deleteSourceAgent`.
- Calls `fetchMigrationPreview(sourceAgentId, targetAgentId)` and `migrateAgentDatabase(...)` from [[Hoshino-Frontend/services/api|API Client]], then invokes `onMigrated()` on completion.
