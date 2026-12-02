---
tags: [memory, backend, baileys, utils, progress, edit]
aliases: [ProgressMessage, progressMessage.ts, createProgressReporter]
updated: 2026-12-02
---

# ⏳ Baileys Progress Message Helper (`progressMessage.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/progressMessage.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/progressMessage.ts)

> [!NOTE]
> Provides in-place editable progress status bubbles using Baileys native `{ text, edit: targetKey }` support, reducing status message spam during media downloads, audio conversion, and Gemini AI generation.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/types/command|CommandContext]]
- **External**: `baileys` (`WAMessage`)
- **Consumers**: [[Hoshino-Backend/commands/downloaders/youtube|youtube.ts]], [[Hoshino-Backend/commands/downloaders/tiktok|tiktok.ts]], [[Hoshino-Backend/commands/downloaders/facebook|facebook.ts]], [[Hoshino-Backend/commands/downloaders/twitter|twitter.ts]], [[Hoshino-Backend/commands/downloaders/spotify|spotify.ts]], [[Hoshino-Backend/commands/downloaders/pinterest|pinterest.ts]], [[Hoshino-Backend/commands/utility/soundsticker|soundsticker.ts]], [[Hoshino-Backend/commands/utility/album|album.ts]], [[Hoshino-Backend/commands/utility/ai|ai.ts]], [[Hoshino-Backend/commands/bluearchive/hoshino|hoshino.ts]]

---

## 📦 Interfaces
- **`ProgressReporter`**: `{ update(text): Promise<void>; complete(text): Promise<void>; fail(text): Promise<void>; getMessageKey(): WAMessage["key"] | undefined }`

---

## 🔧 Functions

### `createProgressReporter(ctx: CommandContext, initialText: string): Promise<ProgressReporter>`
1. Sends initial status message via `ctx.reply(initialText)` and stores the resulting `WAMessage["key"]`.
2. Implements `update`, `complete`, and `fail` via `ctx.sock.sendMessage(ctx.jid, { text, edit: targetKey })`.
3. Automatically falls back to `ctx.reply(text)` if WhatsApp rejects in-place editing or the initial status send failed.
