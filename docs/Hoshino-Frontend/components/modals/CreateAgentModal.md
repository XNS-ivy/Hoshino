---
tags: [memory, frontend, components, modals, agent]
aliases: [CreateAgentModal]
updated: 2026-12-14
---

# `CreateAgentModal`

> **Source Code**: [CreateAgentModal.tsx](../../../../Hoshino-Frontend/src/components/modals/CreateAgentModal.tsx) (179 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/modals/README|Modals MOC]]

## Role & Architectural Scope
Form modal allowing operators to create and initialize a new multi-tenant WhatsApp agent via `onSubmit(name, phoneNumber?)`.

## Props & Behavior
- `CreateAgentModalProps`: `{ isOpen: boolean; onClose: () => void; onSubmit: (name: string, phoneNumber?: string) => Promise<void> }` (returns `null` when `!isOpen`).
- Guards against blank `name`, disables submission during `isSubmitting`, displays error banner when `onSubmit` rejects, avoids `autoFocus` so mobile soft keyboards stay dismissed until the field is tapped, and resets state + closes dialog on success.
