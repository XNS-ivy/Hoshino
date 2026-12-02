---
tags: [memory, backend, commands, group, invite]
aliases: [linkgroup command, grouplink, invitelink]
updated: 2026-12-02
---

# 🔗 `linkgroup` (`linkgroup.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/linkgroup.ts](../../../../Hoshino-Backend/src/commands/group/linkgroup.ts)

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `linkgroup`, `grouplink`, `invitelink`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `botAdminRequired: true`, `textOnly: true`
- **Usage**: `linkgroup`

## ⚙️ Execution Logic
Retrieves the group's active invite token via `ctx.getGroupInviteCode()` and formats `https://chat.whatsapp.com/<code>`.
