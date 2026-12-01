---
tags: [memory, backend, commands, group, settings]
aliases: [disablecmd command, discCmd]
updated: 2026-12-01
---

# 🚫 `disablecmd` (`disablecmd.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/disablecmd.ts](../../../../Hoshino-Backend/src/commands/group/disablecmd.ts)

> [!NOTE]
> Disables a specific command across its canonical name and all aliases inside the current group (`public.agent_group_commands`).

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `disablecmd`, `discCmd`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `textOnly: true`
- **Usage**: `disablecmd nsfw`, `discCmd sticker`

## ⚙️ Execution Logic & Guards
1. Looks up `args[0]` across `commandLoader.getAllCommands()` aliases.
2. **Lockout Protection**: Refuses to disable `enablecmd`, `disablecmd`, `bot`, or `enablebot`.
3. Clears stale alias overrides via `commandRepository.resetGroupCommandStatus(ctx.agentId, ctx.jid, allAliases)` then writes `setGroupCommandStatus(ctx.agentId, ctx.jid, primaryName, "disabled")`.
- **Dependencies**: [[Hoshino-Backend/repositories/command.repository|commandRepository]], [[Hoshino-Backend/services/commandLoader|commandLoader]], [[Hoshino-Backend/utils/logger|logger]]
