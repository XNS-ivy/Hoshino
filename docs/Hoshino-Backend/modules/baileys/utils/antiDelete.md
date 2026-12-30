---
tags: [memory, backend, baileys, utils, moderation, anti-delete]
aliases: [antiDelete.ts, Hybrid Anti-Delete]
updated: 2026-12-30
---

# 🛡️ `antiDelete.ts`

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts)

## ⚙️ Responsibilities
Provides per-agent, per-chat (`@g.us` group or DM/`@lid`) hybrid Anti-Delete handling before revoke handlers overwrite rows in `public.messages`.

- `markBotInitiatedDelete(agentId, messageId)` / `consumeBotInitiatedDelete(agentId, messageId)`: bounded 2-minute TTL map preventing bot-initiated deletes (`antilink`, `antitoxic`, `autodelete`, `delete` command, menu panel revokes, and Web Console delete API) from triggering self-echo alerts.
- `handleAntiDeleteEvent(params, deps?)`:
  - Deduplicates concurrent `WAMessageStubType.REVOKE` and `messages.delete` events (10-minute bounded map) and skips already-deleted records (`content.deleted === true`) or `fromMe === true`.
  - Requires `botEnabled && antiDeleteEnabled` in groups (`@g.us`), or `antiDeleteEnabled` alone in DM/`@lid` chats.
  - Recovers text/location/contact/poll/event payloads from PostgreSQL (`public.messages`), surviving restarts.
  - For media (`image`, `video`, `audio`, `sticker`, `document`), re-sends from RAM `messageStore` when downloadable, or falls back to a warning notice containing sender, type, filename, and caption metadata.

## 🔗 Callers & Tests
- **Event Hooks**: [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|interactiveMessages.ts]] (`WAMessageStubType.REVOKE`), [[Hoshino-Backend/modules/baileys/socket|socket.ts]] (`messages.delete`)
- **Delete Markers**: [[Hoshino-Backend/modules/baileys/utils/groupModeration|groupModeration.ts]], [[Hoshino-Backend/services/commandLoader|commandLoader.ts]], [[Hoshino-Backend/commands/group/delete|delete.ts]], [[Hoshino-Backend/modules/baileys/utils/commandMenuPanel|commandMenuPanel.ts]], [[Hoshino-Backend/routes/messages|routes/messages.ts]]
- **Toggle Command**: [[Hoshino-Backend/commands/group/antidelete|antidelete (`antidelete.ts`)]]
- **Unit Tests**: [Hoshino-Backend/tests/antiDelete.test.ts](../../../../../Hoshino-Backend/tests/antiDelete.test.ts)
