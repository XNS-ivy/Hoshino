---
tags: [memory, backend, commands, owner, moderation]
aliases: [blacklist command, blockuser command]
updated: 2026-12-02
---

# 🚫 `blacklist` (`blacklist.ts`)

**Source Code**: [Hoshino-Backend/src/commands/owner/blacklist.ts](../../../../Hoshino-Backend/src/commands/owner/blacklist.ts)

> [!NOTE]
> Permanently blocks a user (across all linked `@lid` and `@s.whatsapp.net` identities) from interacting with any bot command on this agent.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `blacklist`, `blockuser`
- **Category**: `owner`
- **Access**: `"owner"` (`access: "owner"`)
- **Flags**: `textOnly: true`
- **Usage**: `blacklist @user Spammer`, `blockuser @user`

## ⚙️ Execution Logic & Guards
1. **Target Extraction**: Resolves target JID from `ctx.getMentions()`, numeric digits `args[0]` (`length >= 6`), or `ctx.getQuotedMessage().senderJid`. Replies with usage prompt if missing.
2. **Identity Expansion**: Resolves all `@lid`/`@s.whatsapp.net` identities for both target and bot via [[Hoshino-Backend/services/contextBuilder|resolveUserIdentities()]].
3. **Self-Protection Guards**:
   - Rejects if `targetIdentities` overlaps with `botIdentities` (`"Bot cannot blacklist itself!"`).
   - Rejects if [[Hoshino-Backend/repositories/command.repository|commandRepository.isOwner()]] is true (`"Cannot blacklist a Bot Owner!"`).
4. **Persistence & WA Block Sync**: Extracts reason string (default `"No reason specified"`), calls `commandRepository.addBlacklist(ctx.agentId, identities, reason)`, and synchronizes native WhatsApp contact block via [[Hoshino-Backend/modules/baileys/utils/socketAutomations|syncWhatsAppBlockStatus(ctx.sock, identities, "block")]].
