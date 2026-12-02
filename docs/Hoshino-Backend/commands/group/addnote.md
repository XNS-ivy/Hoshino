---
tags: [memory, backend, command, group, notes, admin]
aliases: [addnote, setnote, addfaq]
updated: 2026-12-02
---

# 📝 `addnote` Command

**Source Code**: [Hoshino-Backend/src/commands/group/addnote.ts](../../../../Hoshino-Backend/src/commands/group/addnote.ts)

> [!NOTE]
> Creates or updates a persistent per-group Note / FAQ entry from inline text (`<name> | <content>`) or a quoted reply message.

---

## 📋 Command Metadata
- **Triggers**: `addnote`, `setnote`, `addfaq`
- **Category**: `group`
- **Access**: Group Admins (`inGroup: true`, `inGroupAccess: "admin"`, `textOnly: true`)
