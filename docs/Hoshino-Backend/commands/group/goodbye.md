---
tags: [memory, backend, commands, group, settings]
aliases: [goodbye command, enablegoodbye, disablegoodbye, left]
updated: 2026-12-01
---

# 👋 `goodbye` (`goodbye.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/goodbye.ts](../../../../Hoshino-Backend/src/commands/group/goodbye.ts)

> [!NOTE]
> Queries or toggles `goodbyeEnabled` in `public.agent_group_settings`, controlling automatic farewell announcements handled by [[Hoshino-Backend/modules/baileys/handlers/group.handler|group.handler.ts]].

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `goodbye`, `enablegoodbye`, `disablegoodbye`, `left`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `textOnly: true`
- **Usage**: `goodbye on`, `goodbye off`, `goodbye`, `enablegoodbye`, `disablegoodbye`

## ⚙️ Execution Logic
- Trigger `enablegoodbye` or `args[0]` in `["on", "enable", "1", "true"]` -> `updateGroupSettings(..., { goodbyeEnabled: true })`.
- Trigger `disablegoodbye` or `args[0]` in `["off", "disable", "0", "false"]` -> `updateGroupSettings(..., { goodbyeEnabled: false })`.
- Otherwise reports current `goodbyeEnabled` status.
- **Dependencies**: [[Hoshino-Backend/repositories/command.repository|commandRepository]]
