---
tags: [memory, backend, commands, group, settings, moderation, anti-delete]
aliases: [antidelete command, antirevoke]
updated: 2026-12-30
---

# 🛡️ `antidelete` (`antidelete.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/antidelete.ts](../../../../Hoshino-Backend/src/commands/group/antidelete.ts)

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `antidelete`, `antirevoke`
- **Category**: `group`
- **Flags**: `inGroup: false`, `textOnly: true` (works in both `@g.us` groups and DM/`@lid` chats)
- **Access**: Group Admins / Bot Owners in groups; Bot Owners only in DM / `@lid` chats
- **Usage**: `antidelete on`, `antidelete off`, `antidelete`

## ⚙️ Execution Logic
Queries or updates `antiDeleteEnabled` (`anti_delete_enabled`) in `public.agent_group_settings` per `(agent_id, jid)` and relies on [[Hoshino-Backend/modules/baileys/utils/antiDelete|antiDelete.ts]] for hybrid recovery:
- Recovers deleted text, location, contact, poll, and event messages directly from PostgreSQL (survives restarts).
- Re-sends deleted media from the in-memory `messageStore` when still cached; otherwise sends a warning notice with sender, type, and caption metadata.
- Automatically ignores `fromMe` outgoing messages, bot-initiated moderation deletes, and duplicate revoke events.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/groupHelper|groupHelper.ts]], [[Hoshino-Backend/repositories/command.repository|commandRepository]]
