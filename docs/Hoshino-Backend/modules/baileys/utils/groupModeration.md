---
tags: [memory, backend, baileys, utils, moderation, antilink, antiviewonce]
aliases: [GroupModeration, groupModeration.ts, handleGroupModeration, extractMessageText, containsExternalLink]
updated: 2026-12-09
---

# 🛡️ Baileys Group Auto-Moderation (`groupModeration.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts)

> [!NOTE]
> Passive per-group Layer-1 moderation enforcing `antiLinkEnabled` (auto-deleting unauthorized external & WhatsApp invite links) and `antiViewOnceEnabled` (automatically unwrapping ViewOnce media) inside [[Hoshino-Backend/services/commandLoader|CommandLoader]].

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/repositories/command.repository|commandRepository & GroupSettings]], [[Hoshino-Backend/services/contextBuilder|buildCommandContext]], [[Hoshino-Backend/utils/logger|logger]], [[Hoshino-Backend/modules/baileys/utils/viewOnceHelper|revealViewOnceMedia]]
- **External**: `baileys` (`normalizeMessageContent`, `proto`, `WAMessage`, `WASocket`)

---

## 🔧 Functions

### `containsToxicWord(text: string, customWords?: string[]): string | null`
Strips invisible zero-width characters (`\u200B-\u200D`, `\uFEFF`, `\u00AD`), collapses 3+ character elongations (`gobloook` -> `goblok` while preserving double-char words like `cook` and `class`), and matches custom or default blocked words on alphanumeric boundaries including trailing emphasis and Indonesian suffixes (`-nya`, `-mu`, `-ku`, `-lah`) for terms `>= 4` chars.

### `extractMessageText(m: proto.IMessage): string`
Unwraps nested `editedMessage`, `protocolMessage.editedMessage`, `ephemeralMessage`, `viewOnce*`, `associatedChildMessage`, `deviceSentMessage`, `groupStatusMessage*`, and `documentWithCaptionMessage` containers via `normalizeMessageContent()`, extracting visible text or caption across text, image, video, PTV video note, document, button, and interactive payloads.

### `containsExternalLink(text: string): boolean`
Bounds inspection to 4,000 characters and tests against non-backtracking URL / invite regex matching `http(s)://`, `www.`, `chat.whatsapp.com/`, `whatsapp.com/channel/`, `wa.me/`, and `t.me/`.

### `handleGroupModeration(params: GroupModerationParams): Promise<{ deletedForAntiLink: boolean; deletedForAntiToxic: boolean }>`
1. Returns `{ deletedForAntiLink: false, deletedForAntiToxic: false }` immediately unless the chat is a group (`@g.us`), non-`fromMe`, `groupSettings.botEnabled === true`, and at least one moderation flag is enabled.
2. **Anti-Link & Anti-Toxic**: Shares a single lazy privilege check (`getOwnerRole`, `isAdmin`, `isBotAdmin`) skipping Group Admins and Bot Owners (with explicit `logger.debug` skip attribution and `logger.warn` when bot lacks admin), deletes offending messages (`{ delete: rawMsg.key }`), warns with mention, and halts downstream command dispatch (`deletedForAntiLink` / `deletedForAntiToxic: true`).
3. **Anti-ViewOnce**: Invokes `revealViewOnceMedia()` with `strictViewOnceOnly: true`, logging `isExpectedUnavailableViewOnceError()` server/withheld states cleanly at `logger.debug` and unexpected failures via `logger.warn`.
