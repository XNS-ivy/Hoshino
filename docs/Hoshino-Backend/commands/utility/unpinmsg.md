---
tags: [memory, backend, commands, utility, pin]
aliases: [unpinmsg command, unpinmessage, lepaspin]
updated: 2026-12-02
---

# 📍 `unpinmsg` (`unpinmsg.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/unpinmsg.ts](../../../../Hoshino-Backend/src/commands/utility/unpinmsg.ts)

> [!NOTE]
> Unpins a replied message in the current chat via `baileys ^7.0.0-rc14`'s flat `pinInChatMessage` unpin payload (`type: proto.PinInChat.Type.UNPIN_FOR_ALL`).

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `unpinmsg`, `unpinmessage`, `lepaspin`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**: `unpinmsg (replying to pinned message)`

## ⚙️ Execution Logic
Delegates directly to [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|executePinMessageAction(ctx, args, "unpin", messageStore)]].
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|interactiveMessages.ts]], [[Hoshino-Backend/modules/baileys/socket|socket.ts]]
