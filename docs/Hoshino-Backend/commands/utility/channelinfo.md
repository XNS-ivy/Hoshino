---
tags: [memory, backend, commands, utility, lookup, channel, newsletter]
aliases: [channelinfo command, newsletter, chinfo, saluran]
updated: 2026-12-02
---

# 📢 `channelinfo` (`channelinfo.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/channelinfo.ts](../../../../Hoshino-Backend/src/commands/utility/channelinfo.ts)

> [!NOTE]
> Fetches public metadata (name, verification badge, subscriber count, description, invite URL, and preview picture) for any public WhatsApp Channel / Newsletter link or `@newsletter` JID via [[Hoshino-Backend/services/contextBuilder|ctx.getNewsletterMetadata()]].

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `channelinfo`, `newsletter`, `chinfo`, `saluran`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**: `channelinfo https://whatsapp.com/channel/0029Va...`, `channelinfo 120363...@newsletter`

## ⚙️ Execution Logic
1. Validates invite URL or `@newsletter` JID via [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|parseNewsletterTarget()]].
2. Calls `ctx.getNewsletterMetadata(rawInput)` and formats both flat and nested MEX responses via `formatNewsletterSummary()`.
3. Sends with channel preview image (`{ image: { url: imageUrl }, caption }`), falling back gracefully to formatted text on missing or unreachable image URLs.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]], [[Hoshino-Backend/utils/logger|logger.ts]]
