---
tags: [memory, backend, commands, group, moderation]
aliases: [disableautodelete command, delautodelete]
updated: 2026-12-01
---

# ✅ `disableautodelete` (`disableautodelete.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/disableautodelete.ts](../../../../Hoshino-Backend/src/commands/group/disableautodelete.ts)

> [!NOTE]
> Removes a user (across all resolved `@lid` and `@s.whatsapp.net` identities) from `public.agent_autodeletes` for the current group.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `disableautodelete`, `delautodelete`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `textOnly: true`
- **Usage**: `disableautodelete @user`, `delautodelete @user`

## ⚙️ Execution Logic
1. Extracts target from mention, 6-16 digit arg, or quoted message sender.
2. Expands linked IDs via `resolveUserIdentities()` and `findGroupParticipant()` / `getParticipantIdentities()`.
3. Calls `commandRepository.removeAutoDelete(ctx.agentId, targetIdentities, ctx.jid)` and mentions target user in confirmation.
- **Dependencies**: [[Hoshino-Backend/repositories/command.repository|commandRepository]], [[Hoshino-Backend/services/contextBuilder|contextBuilder]]
