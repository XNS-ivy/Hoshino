---
tags: [memory, backend, commands, group, moderation]
aliases: [add command, addmember]
updated: 2026-12-02
---

# ➕ `add` (`add.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/add.ts](../../../../Hoshino-Backend/src/commands/group/add.ts)

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `add`, `addmember`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `botAdminRequired: true`, `textOnly: true`
- **Usage**: `add 6281234567890`, `add 6281234567890 6289876543210`, `add (replying to message)`

## ⚙️ Execution Logic
Expands comma/space-delimited phone numbers or quoted sender, prefers `@s.whatsapp.net` (`preferPnForUnmatched = true`), invokes `updateParticipantWithFallback(..., "add")`, and reports per-participant status (`200` added, `403`/`408` privacy restriction, `409` already member, `404` invalid number).
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/groupHelper|groupHelper.ts]]
