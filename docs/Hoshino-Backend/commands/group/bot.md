---
tags: [memory, backend, commands, group, settings]
aliases: [bot command, listen command]
updated: 2026-12-01
---

# 🤖 `bot` (`bot.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/bot.ts](../../../../Hoshino-Backend/src/commands/group/bot.ts)

> [!NOTE]
> Queries or toggles `botEnabled` listening state in the current group. Exempt from `botEnabled === false` lockout in [[Hoshino-Backend/services/commandLoader|CommandLoader]] so group admins can always turn the bot back ON.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `bot`, `listen`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `textOnly: true`
- **Usage**: `bot on`, `bot off`, `bot`

## ⚙️ Execution Logic
- `on` / `enable` / `1` -> `commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, { botEnabled: true })`
- `off` / `disable` / `0` -> `commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, { botEnabled: false })`
- No recognized arg -> reads `commandRepository.getGroupSettings()` and replies with current status.
- **Dependencies**: [[Hoshino-Backend/repositories/command.repository|commandRepository]]
