---
tags: [memory, backend, commands, group, moderation]
aliases: [demote command, unadmin]
updated: 2026-12-02
---

# ⬇️ `demote` (`demote.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/demote.ts](../../../../Hoshino-Backend/src/commands/group/demote.ts)

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `demote`, `unadmin`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `botAdminRequired: true`, `textOnly: true`
- **Usage**: `demote @admin`, `demote (replying to message)`

## ⚙️ Execution Logic
Protects the bot account (`resolveBotIdentities`), Bot Owners (`commandRepository.isOwner`), and Group Creators (`superadmin`), then demotes target Group Admin(s) via `updateParticipantWithFallback(..., "demote")`.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/groupHelper|groupHelper.ts]], [[Hoshino-Backend/repositories/command.repository|commandRepository]]
