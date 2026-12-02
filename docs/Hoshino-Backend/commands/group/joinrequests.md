---
tags: [memory, backend, commands, group, moderation]
aliases: [joinrequests command, joinlist, pendingjoin]
updated: 2026-12-02
---

# 📋 `joinrequests` (`joinrequests.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/joinrequests.ts](../../../../Hoshino-Backend/src/commands/group/joinrequests.ts)

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `joinrequests`, `joinlist`, `pendingjoin`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `botAdminRequired: true`, `textOnly: true`
- **Usage**: `joinrequests`

## ⚙️ Execution Logic
Queries `ctx.sock.groupRequestParticipantsList(ctx.jid)` and renders numbered pending applicants with join method (`invite_link`, `linked_group_join`, `non_admin_add`) and request timestamp.
- **Dependencies**: [[Hoshino-Backend/repositories/command.repository|commandRepository]]
