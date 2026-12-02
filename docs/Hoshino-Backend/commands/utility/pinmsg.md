---
tags: [memory, backend, commands, utility, pin]
aliases: [pinmsg command, pinmessage, sematkan]
updated: 2026-12-02
---

# 📌 `pinmsg` (`pinmsg.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/pinmsg.ts](../../../../Hoshino-Backend/src/commands/utility/pinmsg.ts)

> [!NOTE]
> Pins a replied chat message for `24h`, `7d` (default), or `30d` using `baileys ^7.0.0-rc14`'s flat `pinInChatMessage` payload (`{ pin: targetKey, type: 1, time }`). Uses `pinmsg` triggers to avoid colliding with `.pin` in [[Hoshino-Backend/commands/downloaders/pinterest|pinterest.ts]].

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `pinmsg`, `pinmessage`, `sematkan`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**: `pinmsg (replying to message)`, `pinmsg 24h`, `pinmsg 7d`, `pinmsg 30d`

## ⚙️ Execution Logic
Delegates directly to [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|executePinMessageAction(ctx, args, "pin", messageStore)]].
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|interactiveMessages.ts]], [[Hoshino-Backend/modules/baileys/socket|socket.ts]]
