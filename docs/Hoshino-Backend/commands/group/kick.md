---
tags: [memory, backend, commands, group, moderation]
aliases: [kick command]
updated: 2026-12-01
---

# 🥾 `kick` (`kick.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/kick.ts](../../../../Hoshino-Backend/src/commands/group/kick.ts)

> [!NOTE]
> Removes a target member from the current WhatsApp group, resolving `@lid`/`@s.whatsapp.net` mismatches with fresh group metadata fallback and retry swap on failure.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `kick`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `botAdminRequired: true`, `textOnly: true`
- **Usage**: `kick @user`, `kick (replying to message)`

## ⚙️ Execution Logic & Guards
1. Extracts target from `ctx.getMentions()`, 6-16 digit arg, or `quoted.senderJid`.
2. Expands identities via `resolveUserIdentities()` and `findGroupParticipant()` (fetching fresh `sock.groupMetadata(ctx.jid)` if not found in cache).
3. Refuses to kick the bot itself or any Bot Owner (`commandRepository.isOwner()`).
4. Chooses `removeJid = matchedParticipant.id` (preferring `@lid` if unmatched), runs `sock.groupParticipantsUpdate(ctx.jid, [removeJid], "remove")`, and automatically retries with alternate `@s.whatsapp.net`/`@lid` identity if the first call throws.
- **Dependencies**: [[Hoshino-Backend/repositories/command.repository|commandRepository]], [[Hoshino-Backend/services/contextBuilder|contextBuilder]]
