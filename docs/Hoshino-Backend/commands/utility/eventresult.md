---
tags: [memory, backend, commands, utility, event, rsvp]
aliases: [eventresult command, eventrsvp, hasilevent]
updated: 2026-12-02
---

# 📋 `eventresult` (`eventresult.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/eventresult.ts](../../../../Hoshino-Backend/src/commands/utility/eventresult.ts)

> [!NOTE]
> Displays aggregated RSVP headcounts (`Going`, `Maybe`, `Not Going`) with participant `@mentions` for either the quoted WhatsApp Event or the most recent Event in chat.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `eventresult`, `eventrsvp`, `hasilevent`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**: `eventresult (replying to event)`, `eventresult`

## ⚙️ Execution Logic
1. Resolves the target `InteractiveRecord` (`kind: "event"`) via [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|resolveInteractiveTarget()]].
2. Aggregates encrypted `updatesJson` RSVP responses via `formatEventResultText(record, meId)`.
3. Sends categorized attendee lists (`✅ Going`, `🤔 Maybe`, `❌ Not Going`) with mentions via `ctx.reply({ text, mentions })`.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|interactiveMessages.ts]]
