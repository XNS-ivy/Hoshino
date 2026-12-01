---
tags: [memory, backend, commands, group, settings]
aliases: [disablebot command]
updated: 2026-12-01
---

# 🔕 `disablebot` (`disablebot.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/disablebot.ts](../../../../Hoshino-Backend/src/commands/group/disablebot.ts)

> [!NOTE]
> Directly sets `botEnabled: false` in `public.agent_group_settings` for the current group, silencing all non-exempt commands until `enablebot` or `bot on` is called.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `disablebot`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `textOnly: true`
- **Usage**: `disablebot`

## ⚙️ Execution Logic
Calls `commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, { botEnabled: false })` and confirms in chat.
- **Dependencies**: [[Hoshino-Backend/repositories/command.repository|commandRepository]]
