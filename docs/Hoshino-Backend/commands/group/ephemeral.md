---
tags: [memory, backend, commands, group, settings]
aliases: [ephemeral command, disappearing]
updated: 2026-12-02
---

# ⏳ `ephemeral` (`ephemeral.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/ephemeral.ts](../../../../Hoshino-Backend/src/commands/group/ephemeral.ts)

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `ephemeral`, `disappearing`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `botAdminRequired: true`, `textOnly: true`
- **Usage**: `ephemeral`, `ephemeral off`, `ephemeral 24h`, `ephemeral 7d`, `ephemeral 90d`

## ⚙️ Execution Logic
Queries current `ephemeralDuration` from live `sock.groupMetadata(ctx.jid)` (updating cache) or updates it via `sock.groupToggleEphemeral(ctx.jid, 0 | 86400 | 604800 | 7776000)`.
