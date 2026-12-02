---
tags: [memory, backend, commands, group, settings]
aliases: [opengroup command, open, buka]
updated: 2026-12-02
---

# 🔓 `opengroup` (`opengroup.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/opengroup.ts](../../../../Hoshino-Backend/src/commands/group/opengroup.ts)

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `opengroup`, `open`, `buka`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `botAdminRequired: true`, `textOnly: true`
- **Usage**: `opengroup`, `open`

## ⚙️ Execution Logic
Calls `ctx.sock.groupSettingUpdate(ctx.jid, "not_announcement")` so all members can send messages.
