---
tags: [memory, backend, commands, group, settings]
aliases: [closegroup command, close, tutup]
updated: 2026-12-02
---

# 🔒 `closegroup` (`closegroup.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/closegroup.ts](../../../../Hoshino-Backend/src/commands/group/closegroup.ts)

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `closegroup`, `close`, `tutup`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `botAdminRequired: true`, `textOnly: true`
- **Usage**: `closegroup`, `close`

## ⚙️ Execution Logic
Calls `ctx.sock.groupSettingUpdate(ctx.jid, "announcement")` so only Group Admins can send messages.
