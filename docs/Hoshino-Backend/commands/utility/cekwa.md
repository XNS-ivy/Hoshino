---
tags: [memory, backend, commands, utility, lookup, usync]
aliases: [cekwa command, checkwa, iswa, onwa]
updated: 2026-12-02
---

# 🔍 `cekwa` (`cekwa.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/cekwa.ts](../../../../Hoshino-Backend/src/commands/utility/cekwa.ts)

> [!NOTE]
> Queries WhatsApp USync directory via `sock.onWhatsApp()` to verify registration status of 1–5 phone numbers (normalizing Indonesian `08...` prefixes) and flags Business accounts via `ctx.getBusinessProfile()`.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `cekwa`, `checkwa`, `iswa`, `onwa`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**: `cekwa 081234567890`, `cekwa 6281234567890 6289876543210`, `cekwa @user`

## ⚙️ Execution Logic
1. Extracts up to 5 phone numbers from arguments via [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|normalizeLookupPhone()]] or resolves PN from mentioned/quoted targets (`resolveLookupTargetJid()`).
2. Calls `ctx.sock.onWhatsApp(...uniqueNumbers)` and checks `ctx.getBusinessProfile(match.jid)` for registered numbers.
3. Replies with per-number registration results, canonical JIDs, and Business category badges.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]], [[Hoshino-Backend/utils/logger|logger.ts]]
