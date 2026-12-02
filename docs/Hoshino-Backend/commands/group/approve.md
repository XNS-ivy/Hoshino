---
tags: [memory, backend, commands, group, moderation]
aliases: [approve command, approvejoin]
updated: 2026-12-02
---

# ✅ `approve` (`approve.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/approve.ts](../../../../Hoshino-Backend/src/commands/group/approve.ts)

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `approve`, `approvejoin`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `botAdminRequired: true`, `textOnly: true`
- **Usage**: `approve all`, `approve 6281234567890`

## ⚙️ Execution Logic
Delegates to `executeJoinRequestDecision(ctx, args, "approve")` in [[Hoshino-Backend/modules/baileys/utils/groupHelper|groupHelper.ts]], supporting `all` or specific target numbers/mentions.
