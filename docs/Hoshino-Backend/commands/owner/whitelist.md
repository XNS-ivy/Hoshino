---
tags: [memory, backend, commands, owner, moderation]
aliases: [whitelist command, unblockuser command]
updated: 2026-12-02
---

# ✅ `whitelist` (`whitelist.ts`)

**Source Code**: [Hoshino-Backend/src/commands/owner/whitelist.ts](../../../../Hoshino-Backend/src/commands/owner/whitelist.ts)

> [!NOTE]
> Removes a previously blacklisted user (and all linked WhatsApp identities) from the agent's blacklist table.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `whitelist`, `unblockuser`
- **Category**: `owner`
- **Access**: `"owner"` (`access: "owner"`)
- **Flags**: `textOnly: true`
- **Usage**: `whitelist @user`, `unblockuser @user`

## ⚙️ Execution Logic
1. Resolves target JID from mentions, digits `args[0]` (`length >= 6`), or quoted message sender.
2. Expands identities via [[Hoshino-Backend/services/contextBuilder|resolveUserIdentities()]].
3. Calls [[Hoshino-Backend/repositories/command.repository|commandRepository.removeBlacklist()]] and unblocks the user on WhatsApp via [[Hoshino-Backend/modules/baileys/utils/socketAutomations|syncWhatsAppBlockStatus(ctx.sock, identities, "unblock")]].
