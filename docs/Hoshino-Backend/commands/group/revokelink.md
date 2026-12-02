---
tags: [memory, backend, commands, group, invite]
aliases: [revokelink command, resetlink, revokeinvite]
updated: 2026-12-02
---

# ♻️ `revokelink` (`revokelink.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/revokelink.ts](../../../../Hoshino-Backend/src/commands/group/revokelink.ts)

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `revokelink`, `resetlink`, `revokeinvite`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `botAdminRequired: true`, `textOnly: true`
- **Usage**: `revokelink`

## ⚙️ Execution Logic
Calls `ctx.sock.groupRevokeInvite(ctx.jid)` to invalidate all previous invite links and returns the newly rotated URL.
