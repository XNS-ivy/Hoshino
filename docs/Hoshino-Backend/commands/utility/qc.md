---
tags: [memory, backend, command, utility, sticker, quote]
aliases: [qc, quote, quotesticker]
updated: 2026-12-02
---

# 💬 `qc` Command

**Source Code**: [Hoshino-Backend/src/commands/utility/qc.ts](../../../../Hoshino-Backend/src/commands/utility/qc.ts)

> [!NOTE]
> Renders a WhatsApp-style Quote Chat Bubble WebP sticker with sender display name and profile picture (or initials fallback) via [[Hoshino-Backend/utils/quoteSticker|quoteSticker.ts]].

---

## 📋 Command Metadata
- **Triggers**: `qc`, `quote`, `quotesticker`
- **Category**: `utility`
- **Access**: All users (`textOnly: true`, `executionTimeout: 30000`)

## 🔧 Execution Flow
1. Parses optional `--light` / `--dark` flag and quote text from `args` or replied message (`quoted.text`).
2. Resolves target sender JID and display name (`messageRepository.getPushName` or caller `pushName`), then fetches avatar buffer cleanly via `ctx.sock.profilePictureUrl`.
3. Renders and sends WebP EXIF sticker via `renderQuoteBubbleSticker()`.
