---
tags: [memory, frontend, components, settings, bluearchive, sensei]
aliases: [SenseiDetailModal, SenseiEditBalanceModal]
updated: 2026-12-09
---

# `SenseiDetailModal`

> **Source Code**: [SenseiDetailModal.tsx](../../../../Hoshino-Frontend/src/components/settings/SenseiDetailModal.tsx)
> **Directory MOC**: [[Hoshino-Frontend/components/settings/README|Settings Tabs MOC]]

## Role & Architectural Scope
Nested modal views extracted from [[Hoshino-Frontend/components/settings/SenseiTab|SenseiTab]], both wrapped in [[Hoshino-Frontend/components/ui/README|ModalShell]] (`nested={true}`) for stacked `Escape` key dismissal.

## Exports
- `export const SenseiEditBalanceModal: React.FC<SenseiEditBalanceModalProps>`
- `export const SenseiDetailModal: React.FC<SenseiDetailModalProps>`
