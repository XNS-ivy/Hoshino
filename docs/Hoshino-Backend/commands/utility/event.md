---
tags: [memory, backend, commands, utility, event]
aliases: [event command, acara command, jadwal command]
updated: 2026-12-02
---

# 📅 `event` (`event.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/event.ts](../../../../Hoshino-Backend/src/commands/utility/event.ts)

> [!NOTE]
> Sends native interactive WhatsApp Event invitation cards supporting start/end timestamps, optional descriptions, optional WhatsApp audio/video call links, and persistent RSVP secret storage.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `event`, `acara`, `jadwal`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**:
  - `event Raid Kurokage | 20:00`
  - `event Guild Meeting | besok 19:30 | +2h | Weekly sync`
  - `event Mabar Discord | 2026-12-05 20:00 | 2026-12-05 22:00 | Ranked push --call=video`

## ⚙️ Execution Logic
1. Extracts optional `--call=audio` / `--call=video` flag and parses `<Event Name> | <Start Time> [| <End Time>] [| <Description>]`.
2. Resolves human date/time formats (`+30m`, `+2h`, `+1d`, `HH:MM`, `besok HH:MM`, `DD/MM/YYYY HH:MM`, `YYYY-MM-DD HH:MM`) via [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|parseEventDateTime()]].
3. Dispatches `{ event: { name, startDate, endDate?, description?, call?, isScheduleCall? } }` via `ctx.sock.sendMessage()`.
4. Caches in [[Hoshino-Backend/modules/baileys/socket|messageStore]] and persists into `public.interactive_messages` via `cacheAndPersistInteractiveMessage()`.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|interactiveMessages.ts]], [[Hoshino-Backend/modules/baileys/socket|socket.ts]], [[Hoshino-Backend/utils/logger|logger.ts]]
