---
tags: [memory, backend, command, owner, broadcast]
aliases: [broadcast, bc, bcgc, bcall]
updated: 2026-12-02
---

# 📢 `broadcast` Command

**Source Code**: [Hoshino-Backend/src/commands/owner/broadcast.ts](../../../../Hoshino-Backend/src/commands/owner/broadcast.ts)

> [!NOTE]
> Rate-limited owner announcement dispatcher supporting groups (`--gc`), private chats (`--pc`), all chats (`--all`), dry-run target previews (`--preview`), clamped delays (`--delay=2..30` + jitter), and quoted media attachments.

---

## 📋 Command Metadata
- **Triggers**: `broadcast`, `bc`, `bcgc`, `bcall`
- **Category**: `owner`
- **Access**: Bot Owner (`access: "owner"`, `allowedMediaTypes: ["text", "image", "video", "document"]`, `executionTimeout: 300000`)

## 🔧 Exported Helpers
- **`parseBroadcastOptions(commandName, args)`**: Extracts target scope, clamped inter-message delay `[2000ms..30000ms]`, dry-run preview mode, and announcement body.
