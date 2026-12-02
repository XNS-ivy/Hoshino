---
tags: [memory, backend, commands, utility, lookup, profile, business]
aliases: [bio command, about, whois, fetchstatus]
updated: 2026-12-02
---

# 🪪 `bio` (`bio.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/bio.ts](../../../../Hoshino-Backend/src/commands/utility/bio.ts)

> [!NOTE]
> Inspects a target WhatsApp user's About/Bio text (`sock.fetchStatus()`), Bio timestamp, WhatsApp Business Profile details (`ctx.getBusinessProfile()`), push name (`messageRepository`), and HD profile picture preview.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `bio`, `about`, `whois`, `fetchstatus`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**: `bio`, `bio @user`, `bio 6281234567890`, `whois (replying to message)`

## ⚙️ Execution Logic
1. Resolves canonical target JID (`pnJid || targetJid`) via [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|resolveLookupTargetJid()]].
2. Runs `ctx.sock.fetchStatus()`, `ctx.getBusinessProfile()`, `ctx.getProfilePicUrl()`, and `messageRepository.getPushName()` concurrently with `Promise.allSettled()`.
3. Formats summary via `formatUserBioSummary()` (explicitly detecting WhatsApp privacy restrictions when status string is `""`) and sends with avatar preview image when available.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]], [[Hoshino-Backend/repositories/message.repository|messageRepository]], [[Hoshino-Backend/utils/logger|logger.ts]]
