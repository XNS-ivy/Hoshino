---
tags: [memory, backend, command, group, notes, admin]
aliases: [delnote, rmnote, delfaq]
updated: 2026-12-02
---

# 🗑️ `delnote` Command

**Source Code**: [Hoshino-Backend/src/commands/group/delnote.ts](../../../../Hoshino-Backend/src/commands/group/delnote.ts)

> [!NOTE]
> Deletes a persistent Group Note / FAQ entry from the current group.

---

## 📋 Command Metadata
- **Triggers**: `delnote`, `rmnote`, `delfaq`
- **Category**: `group`
- **Access**: Group Admins (`inGroup: true`, `inGroupAccess: "admin"`, `textOnly: true`)
