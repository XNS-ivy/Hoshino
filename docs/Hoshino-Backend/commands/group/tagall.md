---
tags: [memory, backend, commands, group, mention]
aliases: [tagall command, everyone, mentionall]
updated: 2026-12-02
---

# 📣 `tagall` (`tagall.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/tagall.ts](../../../../Hoshino-Backend/src/commands/group/tagall.ts)

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `tagall`, `everyone`, `mentionall`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `textOnly: true`
- **Usage**: `tagall`, `tagall Emergency guild meeting!`

## ⚙️ Execution Logic
Reads `groupMeta.participants` via `ctx.getGroupMetadata()` and sends a numbered `@user` roll-call announcement quoting the trigger message.
- **Dependencies**: [[Hoshino-Backend/repositories/command.repository|commandRepository]]
