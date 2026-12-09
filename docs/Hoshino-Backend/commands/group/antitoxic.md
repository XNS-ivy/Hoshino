---
tags: [memory, backend, command, group, moderation, antitoxic]
aliases: [antitoxic, wordfilter, toxicfilter]
updated: 2026-12-09
---

# 🛡️ `antitoxic` Command

**Source Code**: [Hoshino-Backend/src/commands/group/antitoxic.ts](../../../../Hoshino-Backend/src/commands/group/antitoxic.ts)

> [!NOTE]
> Toggles passive word-filter moderation and manages custom blocked word lists stored per group in `public.agent_group_settings`, enforced by [[Hoshino-Backend/modules/baileys/utils/groupModeration|groupModeration]].

---

## 📋 Command Metadata
- **Triggers**: `antitoxic`, `wordfilter`, `toxicfilter`
- **Category**: `group`
- **Access**: Group Admins (`inGroup: true`, `inGroupAccess: "admin"`, `textOnly: true`)
- **Subcommands**: `on`, `off`, `add <words...>`, `del <words...>`, `list`, `reset`
- **Behavior Notes**: Clarifies when enabling that Group Admins, Bot Owners, and the bot's own messages (`fromMe`) are exempt, and reminds if group `botEnabled` is still OFF.
