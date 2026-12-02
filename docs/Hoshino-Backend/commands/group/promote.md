---
tags: [memory, backend, commands, group, moderation]
aliases: [promote command, makeadmin]
updated: 2026-12-02
---

# 👑 `promote` (`promote.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/promote.ts](../../../../Hoshino-Backend/src/commands/group/promote.ts)

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `promote`, `makeadmin`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `botAdminRequired: true`, `textOnly: true`
- **Usage**: `promote @user`, `promote (replying to message)`

## ⚙️ Execution Logic
Extracts one or more targets via `extractTargetJidsFromContext()`, skips existing admins/superadmins, and promotes members to Group Admin via `updateParticipantWithFallback(..., "promote")`.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/groupHelper|groupHelper.ts]]
