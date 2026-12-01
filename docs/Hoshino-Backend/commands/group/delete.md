---
tags: [memory, backend, commands, group, moderation]
aliases: [delete command, del command]
updated: 2026-12-01
---

# 🧹 `delete` (`delete.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/delete.ts](../../../../Hoshino-Backend/src/commands/group/delete.ts)

> [!NOTE]
> Deletes a replied-to WhatsApp message sent by either the bot or another group member (requires bot group admin for other users' messages), plus deletes the triggering command message when permitted.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `delete`, `del`, `d`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `textOnly: true`
- **Usage**: `del (replying to target message)`

## ⚙️ Execution Logic & Guards
1. Requires `ctx.getQuotedMessage()` with `rawQuoted` and target `stanzaId` / `quoted.key.id`.
2. Checks `isFromMe` using both `quoted.key.fromMe` and resolved `botIdentities` via `resolveUserIdentities()`.
3. Calls `ctx.getSenderAdminStatus()`; rejects deletion of another participant's message unless `isBotAdmin === true`.
4. Sends WhatsApp revoke (`{ delete: { remoteJid, fromMe, id, participant } }`), then revokes `ctx.rawMsg.key` if `isBotAdmin || ctx.rawMsg.key.fromMe`.
- **Dependencies**: [[Hoshino-Backend/repositories/command.repository|commandRepository]], [[Hoshino-Backend/services/contextBuilder|resolveUserIdentities]]
