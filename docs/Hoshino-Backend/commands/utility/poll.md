---
tags: [memory, backend, commands, utility, poll]
aliases: [poll command, polling command, vote command]
updated: 2026-12-02
---

# 📊 `poll` (`poll.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/poll.ts](../../../../Hoshino-Backend/src/commands/utility/poll.ts)

> [!NOTE]
> Creates native WhatsApp single-choice or multi-choice interactive Poll messages via Baileys (`pollCreationMessageV3`) and persists the generated `messageSecret` into `public.interactive_messages` so incoming votes can always be decrypted.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `poll`, `polling`, `vote`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**:
  - `poll Makan siang apa? | Ramen | Bakso | Nasi Goreng`
  - `poll --multi Pilih game | Blue Archive | Valorant | Minecraft`

## ⚙️ Execution Logic
1. Parses raw arguments via [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|parsePollInput()]], supporting `--multi` / `-m` (`selectableCount: 0` vs default `1`) and `2..12` unique pipe-delimited options.
2. Resolves `isCommunityAnnounce` group metadata when inside a group so `toAnnouncementGroup` matches group policy.
3. Sends `{ poll: { name, values, selectableCount, toAnnouncementGroup } }` as a quoted reply.
4. Stores the full sent `WAMessage` inside [[Hoshino-Backend/modules/baileys/socket|messageStore]] and persists its `messageSecret` via `cacheAndPersistInteractiveMessage()`.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|interactiveMessages.ts]], [[Hoshino-Backend/modules/baileys/socket|socket.ts]], [[Hoshino-Backend/utils/logger|logger.ts]]
