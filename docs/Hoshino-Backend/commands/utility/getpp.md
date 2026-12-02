---
tags: [memory, backend, commands, utility, lookup, avatar]
aliases: [getpp command, pp, avatar, pfp]
updated: 2026-12-02
---

# 🖼️ `getpp` (`getpp.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/getpp.ts](../../../../Hoshino-Backend/src/commands/utility/getpp.ts)

> [!NOTE]
> Fetches and sends the high-resolution WhatsApp profile picture for the caller, `@mentioned` user, replied sender, phone number, or current group chat (`getpp group`) via [[Hoshino-Backend/services/contextBuilder|ctx.getProfilePicUrl()]].

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `getpp`, `pp`, `avatar`, `pfp`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**: `getpp`, `getpp @user`, `getpp 6281234567890`, `getpp group`, `pp (replying to message)`

## ⚙️ Execution Logic
1. Checks `group` / `gc` argument (using `ctx.jid` inside groups) or resolves target user JID via [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|resolveLookupTargetJid()]].
2. Fetches avatar URL via `ctx.getProfilePicUrl(targetJid)` (retrying alternative `@lid` / PN domain if initial lookup returns `null`).
3. Sends the image directly (`{ image: { url: picUrl } }`), falling back cleanly to returning the CDN link if image relay fails.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]], [[Hoshino-Backend/utils/logger|logger.ts]]
