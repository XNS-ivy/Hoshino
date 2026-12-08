---
tags: [memory, frontend, components, settings, groups, commands]
aliases: [InGroupCommandRow]
updated: 2026-12-09
---

# `InGroupCommandRow`

> **Source Code**: [InGroupCommandRow.tsx](../../../../Hoshino-Frontend/src/components/settings/InGroupCommandRow.tsx)
> **Directory MOC**: [[Hoshino-Frontend/components/settings/README|Settings Tabs MOC]]

## Role & Architectural Scope
Single command override row extracted from [[Hoshino-Frontend/components/settings/InGroupCommandModal|InGroupCommandModal]], displaying command name/aliases, category badge, registration/global status alerts, per-command reset action, and tactical ENABLED/DISABLED switch.

## Exports
- `export const InGroupCommandRow: React.FC<InGroupCommandRowProps>`
