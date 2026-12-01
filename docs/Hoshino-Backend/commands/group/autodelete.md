---
tags: [memory, backend, commands, group, moderation]
aliases: [autodelete command]
updated: 2026-12-01
---

# 🗑️ `autodelete` (`autodelete.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/autodelete.ts](../../../../Hoshino-Backend/src/commands/group/autodelete.ts)

> [!NOTE]
> Adds a group member (across all resolved `@lid` and `@s.whatsapp.net` identities) to `public.agent_autodeletes` scoped to `ctx.jid`, causing `CommandLoader` to automatically delete their subsequent messages in that group.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `autodelete`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `textOnly: true`
- **Usage**: `autodelete @user`, `autodelete (replying to message)`

## ⚙️ Execution Logic & Guards
1. Extracts target from `ctx.getMentions()`, 6-16 digit args, or `quoted.senderJid`.
2. Expands identities via [[Hoshino-Backend/services/contextBuilder|resolveUserIdentities()]] & `findGroupParticipant()`, refreshing `sock.groupMetadata(ctx.jid)` if not found in cache (`setCachedGroupMetadata`).
3. Refuses to target the bot itself or any Bot Owner (`commandRepository.isOwner`).
4. Persists all identities via `commandRepository.addAutoDelete(ctx.agentId, targetIdentities, ctx.jid)` and mentions target user in confirmation.
- **Dependencies**: [[Hoshino-Backend/repositories/command.repository|commandRepository]], [[Hoshino-Backend/services/contextBuilder|contextBuilder]]
