---
tags: [memory, backend, command, group, goodbye, template]
aliases: [setgoodbye]
updated: 2026-12-02
---

# 👋 `setgoodbye` Command

**Source Code**: [Hoshino-Backend/src/commands/group/setgoodbye.ts](../../../../Hoshino-Backend/src/commands/group/setgoodbye.ts)

> [!NOTE]
> Sets, previews, or resets per-group custom goodbye farewell templates (`{user}`, `{group}`, `{count}`) rendered by [[Hoshino-Backend/modules/baileys/handlers/group.handler|group.handler]].

---

## 📋 Command Metadata
- **Triggers**: `setgoodbye`
- **Category**: `group`
- **Access**: Group Admins (`inGroup: true`, `inGroupAccess: "admin"`, `textOnly: true`)
