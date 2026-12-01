---
tags: [memory, backend, commands, group, settings]
aliases: [welcome command, enablewelcome, disablewelcome]
updated: 2026-12-01
---

# 🎉 `welcome` (`welcome.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/welcome.ts](../../../../Hoshino-Backend/src/commands/group/welcome.ts)

> [!NOTE]
> Queries or toggles `welcomeEnabled` in `public.agent_group_settings`, controlling automatic greeting announcements handled by [[Hoshino-Backend/modules/baileys/handlers/group.handler|group.handler.ts]].

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `welcome`, `enablewelcome`, `disablewelcome`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `textOnly: true`
- **Usage**: `welcome on`, `welcome off`, `welcome`, `enablewelcome`, `disablewelcome`

## ⚙️ Execution Logic
- Trigger `enablewelcome` or `args[0]` in `["on", "enable", "1", "true"]` -> `updateGroupSettings(..., { welcomeEnabled: true })`.
- Trigger `disablewelcome` or `args[0]` in `["off", "disable", "0", "false"]` -> `updateGroupSettings(..., { welcomeEnabled: false })`.
- Otherwise reports current `welcomeEnabled` status.
- **Dependencies**: [[Hoshino-Backend/repositories/command.repository|commandRepository]]
