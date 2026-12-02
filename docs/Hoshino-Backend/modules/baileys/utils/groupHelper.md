---
tags: [memory, backend, baileys, utils, group]
aliases: [GroupHelper, getOrFetchGroupMetadata, resolveGroupSubject, refreshGroupCache, resolveGroupTarget, updateParticipantWithFallback]
updated: 2026-12-02
---

# 🏢 Baileys Group Helper (`groupHelper.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts)

> [!NOTE]
> Coordinates cached/live WhatsApp group metadata lookups, shared participant identity resolution, `@lid`/`@s.whatsapp.net` mutation retries, boolean toggle parsing, invite code extraction, and join-request decision handling.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/types/command|CommandContext]], [[Hoshino-Backend/repositories/command.repository|commandRepository]], [[Hoshino-Backend/services/contextBuilder|contextBuilder.ts]]
- **External**: `@cacheable/node-cache`, `baileys` (`GroupMetadata`, `GroupParticipant`, `WASocket`)

---

## 🔧 Functions

### Metadata & Cache Helpers
- `getOrFetchGroupMetadata(sock, jid, groupCache)` / `resolveGroupSubject(jid, sock, groupCache)` / `refreshGroupCache(sock, groupId, groupCache)`

### Participant & Action Helpers
- `parseToggleFlag(cmdName, args, enableAliases?, disableAliases?)`: Parses `on`/`off` toggle flags cleanly.
- `extractInviteCode(rawInput)`: Extracts the raw invite token from `chat.whatsapp.com/...` URLs.
- `extractTargetJidsFromContext(ctx, args)`: Collects deduplicated user JIDs from mentions, digit arguments, or quoted sender.
- `resolveBotIdentities(sock, groupMeta)` & `resolveGroupTarget(sock, groupJid, targetJid, initialMeta, preferPnForUnmatched?)`: Resolves `@lid`/`@s.whatsapp.net` identities and matches `GroupParticipant` with live `groupMetadata` cache-miss fallback.
- `updateParticipantWithFallback(sock, groupJid, preferredJid, targetIdentities, action)`: Calls `groupParticipantsUpdate` and automatically retries with alternate `@lid`/`@s.whatsapp.net` identity on failure.
- `executeJoinRequestDecision(ctx, args, action)`: Shared handler for `approve` and `reject` join-request commands (`all` or targeted applicants).
