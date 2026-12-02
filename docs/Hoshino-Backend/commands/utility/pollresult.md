---
tags: [memory, backend, commands, utility, poll]
aliases: [pollresult command, pollresults, hasilpoll]
updated: 2026-12-02
---

# 📈 `pollresult` (`pollresult.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/pollresult.ts](../../../../Hoshino-Backend/src/commands/utility/pollresult.ts)

> [!NOTE]
> Aggregates and formats decrypted live Poll vote tallies and voter `@mentions` for either the quoted Poll or the most recent Poll in the current chat.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `pollresult`, `pollresults`, `hasilpoll`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**: `pollresult (replying to poll)`, `pollresult`

## ⚙️ Execution Logic
1. Resolves the target `InteractiveRecord` (`kind: "poll"`) via [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|resolveInteractiveTarget()]].
2. Aggregates decrypted `updatesJson` vote records through `formatPollResultText(record, meId)`.
3. Sends formatted ASCII progress bars, per-option vote counts/percentages, and mentions for voters via `ctx.reply({ text, mentions })`.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|interactiveMessages.ts]]
