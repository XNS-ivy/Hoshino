---
tags: [memory, backend, command, group, notes, faq]
aliases: [note, notes, faq]
updated: 2026-12-02
---

# 📒 `note` Command

**Source Code**: [Hoshino-Backend/src/commands/group/note.ts](../../../../Hoshino-Backend/src/commands/group/note.ts)

> [!NOTE]
> Retrieves a stored Group Note / FAQ entry by slug key or lists all saved note keys in the current group via [[Hoshino-Backend/repositories/productivity.repository|productivityRepository]].

---

## 📋 Command Metadata
- **Triggers**: `note`, `notes`, `faq`
- **Category**: `group`
- **Access**: All group members (`inGroup: true`, `textOnly: true`)
