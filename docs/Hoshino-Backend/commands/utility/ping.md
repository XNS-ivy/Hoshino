---
tags: [memory, backend, commands, utility, ping]
aliases: [ping command]
updated: 2026-12-01
---

# 🏓 `ping` (`ping.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/ping.ts](../../../../Hoshino-Backend/src/commands/utility/ping.ts)

> [!NOTE]
> Measures round-trip WhatsApp message dispatch latency and edits the `"🏓 Pong!"` message in place with millisecond response timing.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `ping`, `p`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**: `ping`, `p`

## ⚙️ Execution Logic
Records `start = Date.now()`, awaits `ctx.reply("🏓 Pong!")`, computes `latency = Date.now() - start`, and edits `msg.key` via `ctx.sock.sendMessage(ctx.jid, { text: ..., edit: msg.key })`.
- **Dependencies**: [[Hoshino-Backend/utils/logger|logger.ts]]
