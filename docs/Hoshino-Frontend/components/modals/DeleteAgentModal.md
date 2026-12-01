---
tags: [memory, frontend, components, modals, delete]
aliases: [DeleteAgentModal]
updated: 2026-12-01
---

# `DeleteAgentModal`

> **Source Code**: [DeleteAgentModal.tsx](../../../../Hoshino-Frontend/src/components/modals/DeleteAgentModal.tsx) (107 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/modals/README|Modals MOC]]

## Role & Architectural Scope
Destructive confirmation dialog warning the operator before permanently erasing an agent and its PostgreSQL authentication keys.

## Props & Behavior
- `DeleteAgentModalProps`: `{ agent: Agent | null; onClose: () => void; onConfirmDelete: () => Promise<void> }` (returns `null` when `agent === null`).
- Tracks `isDeleting` state to disable Cancel/Confirm buttons and prevent backdrop dismissal while deletion is in flight.
