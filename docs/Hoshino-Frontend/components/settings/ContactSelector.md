---
tags: [memory, frontend, components, settings, contacts]
aliases: [ContactSelector]
updated: 2026-12-01
---

# `ContactSelector`

> **Source Code**: [ContactSelector.tsx](../../../../Hoshino-Frontend/src/components/settings/ContactSelector.tsx) (50 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/settings/README|Settings Tabs MOC]]

## Role & Architectural Scope
Reusable dropdown picker allowing admins in [[Hoshino-Frontend/components/settings/OwnersTab|OwnersTab]], [[Hoshino-Frontend/components/settings/BlacklistTab|BlacklistTab]], and [[Hoshino-Frontend/components/settings/AutoDeleteTab|AutoDeleteTab]] to prefill user JIDs from stored contacts.

## Exports
- `export interface ContactItem { jid: string; pushName: string | null; phoneNumber: string }`
- `export const ContactSelector: React.FC<{ contacts: ContactItem[]; onSelectJid: (jid: string) => void; themeColor?: string }>` — Returns `null` when `contacts.length === 0`.
