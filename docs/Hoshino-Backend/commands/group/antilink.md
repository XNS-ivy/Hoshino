---
tags: [memory, backend, commands, group, settings, moderation]
aliases: [antilink command]
updated: 2026-12-02
---

# 🛡️ `antilink` (`antilink.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/antilink.ts](../../../../Hoshino-Backend/src/commands/group/antilink.ts)

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `antilink`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `textOnly: true`
- **Usage**: `antilink on`, `antilink off`, `antilink`

## ⚙️ Execution Logic
Queries or updates `antiLinkEnabled` in `public.agent_group_settings`, warning admins if the bot lacks Group Admin rights needed for automatic deletion by [[Hoshino-Backend/modules/baileys/utils/groupModeration|groupModeration.ts]].
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/groupHelper|groupHelper.ts]], [[Hoshino-Backend/repositories/command.repository|commandRepository]]
