---
tags: [memory, backend, commands, group, settings]
aliases: [enablebot command]
updated: 2026-12-01
---

# 🔔 `enablebot` (`enablebot.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/enablebot.ts](../../../../Hoshino-Backend/src/commands/group/enablebot.ts)

> [!NOTE]
> Sets `botEnabled: true` in `public.agent_group_settings` for the current group so the agent listens to commands. Exempt from `botEnabled === false` lockout in `CommandLoader`.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `enablebot`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `textOnly: true`
- **Usage**: `enablebot`

## ⚙️ Execution Logic
Calls `commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, { botEnabled: true })` and confirms in chat.
- **Dependencies**: [[Hoshino-Backend/repositories/command.repository|commandRepository]]
