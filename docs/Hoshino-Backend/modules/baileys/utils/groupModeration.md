---
tags: [memory, backend, baileys, utils, moderation, antilink, antiviewonce]
aliases: [GroupModeration, groupModeration.ts, handleGroupModeration, extractMessageText, containsExternalLink]
updated: 2026-12-02
---

# 🛡️ Baileys Group Auto-Moderation (`groupModeration.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts)

> [!NOTE]
> Passive per-group Layer-1 moderation enforcing `antiLinkEnabled` (auto-deleting unauthorized external & WhatsApp invite links) and `antiViewOnceEnabled` (automatically unwrapping ViewOnce media) inside [[Hoshino-Backend/services/commandLoader|CommandLoader]].

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/repositories/command.repository|commandRepository & GroupSettings]], [[Hoshino-Backend/services/contextBuilder|buildCommandContext]], [[Hoshino-Backend/utils/logger|logger]], [[Hoshino-Backend/modules/baileys/utils/viewOnceHelper|revealViewOnceMedia]]
- **External**: `baileys` (`proto`, `WAMessage`, `WASocket`)

---

## 🔧 Functions

### `extractMessageText(m: proto.IMessage): string`
Unwraps `ephemeralMessage` and `viewOnce*` containers and extracts visible text or media captions across `conversation`, `extendedTextMessage.text`, `imageMessage.caption`, `videoMessage.caption`, `documentMessage.caption`, and `documentWithCaptionMessage`.

### `containsExternalLink(text: string): boolean`
Bounds inspection to 4,000 characters and tests against non-backtracking URL / invite regex matching `http(s)://`, `www.`, `chat.whatsapp.com/`, `whatsapp.com/channel/`, `wa.me/`, and `t.me/`.

### `handleGroupModeration(params: GroupModerationParams): Promise<{ deletedForAntiLink: boolean }>`
1. Returns `{ deletedForAntiLink: false }` immediately unless the chat is a group (`@g.us`), non-`fromMe`, `groupSettings.botEnabled === true`, and at least one moderation flag is enabled.
2. **Anti-Link**: Exempts Bot Owners and Group Admins via lazy context checks; requires `isBotAdmin` to invoke `{ delete: rawMsg.key }`, notifies the sender via mention, and halts downstream command dispatch (`deletedForAntiLink: true`).
3. **Anti-ViewOnce**: Invokes `revealViewOnceMedia()` with `strictViewOnceOnly: true`, logging stream expiry warnings without blocking commands.
