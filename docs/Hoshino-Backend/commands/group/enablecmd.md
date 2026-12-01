---
tags: [memory, backend, commands, group, settings]
aliases: [enablecmd command, gencmd]
updated: 2026-12-01
---

# ✅ `enablecmd` (`enablecmd.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/enablecmd.ts](../../../../Hoshino-Backend/src/commands/group/enablecmd.ts)

> [!NOTE]
> Registers or re-enables a command inside the current group (required for opt-in commands with `needAdminRegisterThisCommand: true` such as `nsfw`).

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `enablecmd`, `gencmd`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `textOnly: true`
- **Usage**: `enablecmd nsfw`, `gencmd sticker`

## ⚙️ Execution Logic
Resolves target command via `commandLoader.getAllCommands()`, clears stale per-alias records (`resetGroupCommandStatus`), and stores `setGroupCommandStatus(ctx.agentId, ctx.jid, primaryName, "enabled")`.
- **Dependencies**: [[Hoshino-Backend/repositories/command.repository|commandRepository]], [[Hoshino-Backend/services/commandLoader|commandLoader]], [[Hoshino-Backend/utils/logger|logger]]
