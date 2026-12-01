---
tags: [memory, backend, commands, utility, viewonce]
aliases: [viewonce command, rvo command, unblur]
updated: 2026-12-01
---

# 🔓 `viewonce` (`viewonce.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/viewonce.ts](../../../../Hoshino-Backend/src/commands/utility/viewonce.ts)

> [!NOTE]
> Unwraps and re-sends replied WhatsApp ViewOnce (`viewOnceMessage`, `viewOnceMessageV2`, `viewOnceMessageV2Extension`, or `viewOnce` flag) photos, videos, and voice notes.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `rvo`, `readviewonce`, `viewonce`, `vo`, `unblur`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**: `rvo (replying to viewonce message)`, `viewonce (replying to viewonce message)`

## ⚙️ Execution Logic
1. Unwraps nested ViewOnce container inside `quoted.message` to locate `imageMessage`, `videoMessage`, or `audioMessage`.
2. Constructs a `WAMessage` wrapper `{ key: quoted.key, message: innerMessage }` and downloads bytes via `downloadMediaMessage()`.
3. Forwards unwrapped `image`, `video`, or `audio` (preserving `ptt` flag + caption) to chat; logs expired/failed download errors via `logger.error`.
- **Dependencies**: [[Hoshino-Backend/utils/logger|logger.ts]], `baileys`
