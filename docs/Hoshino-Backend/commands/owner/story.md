---
tags: [memory, backend, commands, owner, status, broadcast]
aliases: [story command, poststatus, wastatus]
updated: 2026-12-02
---

# 📢 `story` (`story.ts`)

**Source Code**: [Hoshino-Backend/src/commands/owner/story.ts](../../../../Hoshino-Backend/src/commands/owner/story.ts)

> [!NOTE]
> Publishes text (with optional `--bg=#RRGGBB` and `--font=N`), image, video, or audio WhatsApp Status updates (`status@broadcast`) directly from WhatsApp chat to all known agent contacts and owners.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `story`, `poststatus`, `wastatus`
- **Category**: `owner`
- **Access**: `"owner"` (`access: "owner"`)
- **Flags**: `allowedMediaTypes: ["text", "image", "video", "audio"]`, `executionTimeout: 60000`
- **Usage**:
  - `story Hello from Hoshino Bot!`
  - `story --bg=#0f1420 --font=2 Good morning everyone!`
  - `story Caption here (sending/replying image or video)`

## ⚙️ Execution Logic
1. Extracts optional `--bg` and `--font` flags and checks attached/quoted media via [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|resolveSourceMedia()]].
2. Creates editable progress reporter via [[Hoshino-Backend/modules/baileys/utils/progressMessage|createProgressReporter()]].
3. Dispatches Status payload to `status@broadcast` using [[Hoshino-Backend/modules/baileys/utils/socketAutomations|publishWhatsAppStory()]] and edits the progress bubble with delivered recipient count.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/socketAutomations|socketAutomations.ts]], [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]], [[Hoshino-Backend/modules/baileys/utils/progressMessage|progressMessage.ts]], [[Hoshino-Backend/utils/logger|logger.ts]]
