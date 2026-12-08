---
tags: [memory, frontend, components, modals, database]
aliases: [DatabaseModal]
updated: 2026-12-09
---

# `DatabaseModal`

> **Source Code**: [DatabaseModal.tsx](../../../../Hoshino-Frontend/src/components/modals/DatabaseModal.tsx) (686 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/modals/README|Modals MOC]]

## Role & Architectural Scope
PostgreSQL storage health, base64 bloat purge, retention policy, log cleanup, and `VACUUM` control modal wrapped in [[Hoshino-Frontend/components/ui/README|ModalShell]] (`SEC-12 // POSTGRESQL`), consuming [[Hoshino-Backend/routes/database|/api/database/*]] endpoints via [[Hoshino-Frontend/services/api|API Client]] and delegating policy/log configuration panels to [[Hoshino-Frontend/components/modals/DatabaseRetentionPanel|DatabaseRetentionPanel]].

## Props & State
- `DatabaseModalProps`: `{ isOpen: boolean; onClose: () => void }` (returns `null` when `!isOpen`).
- Loads metrics on open via `fetchDatabaseStats()`, populating editable retention controls:
  - Message retention: `autoPrune`, `retentionDays` (default `7`), `maxPerChat` (default `500`), `cleanMediaBloat`
  - System log retention: `autoCleanLogs`, `logRetentionDays` (default `7`), collapsible log file list (`showLogFiles`)
  - Analytics event retention: `autoPruneAnalytics`, `analyticsRetentionDays` (default `30`)
- Dispatches `updateDatabaseSettings`, `cleanDatabaseMessages`, `flushLogs`, and `runDatabaseVacuum` with `toast` feedback notifications.
