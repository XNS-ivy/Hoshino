---
tags: [memory, backend, commands, group, moderation]
aliases: [reject command, rejectjoin]
updated: 2026-12-02
---

# 🚫 `reject` (`reject.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/reject.ts](../../../../Hoshino-Backend/src/commands/group/reject.ts)

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `reject`, `rejectjoin`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `botAdminRequired: true`, `textOnly: true`
- **Usage**: `reject all`, `reject 6281234567890`

## ⚙️ Execution Logic
Delegates to `executeJoinRequestDecision(ctx, args, "reject")` in [[Hoshino-Backend/modules/baileys/utils/groupHelper|groupHelper.ts]], supporting `all` or specific target numbers/mentions.
