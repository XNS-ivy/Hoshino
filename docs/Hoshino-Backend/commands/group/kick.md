---
tags: [memory, backend, commands, group, moderation]
aliases: [kick command]
updated: 2026-12-02
---

# 🥾 `kick` (`kick.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/kick.ts](../../../../Hoshino-Backend/src/commands/group/kick.ts)

> [!NOTE]
> Removes a target member from the current WhatsApp group using shared `@lid`/`@s.whatsapp.net` resolution and retry helpers from [[Hoshino-Backend/modules/baileys/utils/groupHelper|groupHelper.ts]].

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `kick`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `botAdminRequired: true`, `textOnly: true`
- **Usage**: `kick @user`, `kick (replying to message)`

## ⚙️ Execution Logic & Guards
1. Extracts target via `extractTargetJidsFromContext()` and resolves participant identities via `resolveGroupTarget()`.
2. Refuses to kick the bot itself (`resolveBotIdentities()`) or any Bot Owner (`commandRepository.isOwner()`).
3. Executes `updateParticipantWithFallback(..., "remove")`, reporting result or alternate-JID failure clearly.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/groupHelper|groupHelper.ts]], [[Hoshino-Backend/repositories/command.repository|commandRepository]]
