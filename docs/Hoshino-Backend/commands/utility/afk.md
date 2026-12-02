---
tags: [memory, backend, command, utility, afk]
aliases: [afk, away]
updated: 2026-12-02
---

# 💤 `afk` Command

**Source Code**: [Hoshino-Backend/src/commands/utility/afk.ts](../../../../Hoshino-Backend/src/commands/utility/afk.ts)

> [!NOTE]
> Enables persistent AFK mode stored across user LID/PN identities in PostgreSQL via [[Hoshino-Backend/repositories/productivity.repository|productivityRepository]] and passively handled by [[Hoshino-Backend/modules/baileys/utils/afkHelper|afkHelper]].

---

## 📋 Command Metadata
- **Triggers**: `afk`, `away`
- **Category**: `utility`
- **Access**: All users (`textOnly: true`)
