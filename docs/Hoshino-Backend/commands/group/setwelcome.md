---
tags: [memory, backend, command, group, welcome, template]
aliases: [setwelcome]
updated: 2026-12-02
---

# 👋 `setwelcome` Command

**Source Code**: [Hoshino-Backend/src/commands/group/setwelcome.ts](../../../../Hoshino-Backend/src/commands/group/setwelcome.ts)

> [!NOTE]
> Sets, previews, or resets per-group custom welcome greeting templates (`{user}`, `{group}`, `{count}`) rendered by [[Hoshino-Backend/modules/baileys/handlers/group.handler|group.handler]].

---

## 📋 Command Metadata
- **Triggers**: `setwelcome`
- **Category**: `group`
- **Access**: Group Admins (`inGroup: true`, `inGroupAccess: "admin"`, `textOnly: true`)
