---
tags: [memory, backend, baileys, utils, interactive, fallback]
aliases: [CommandMenuPanel, commandMenuPanel.ts, sendCommandMenu]
updated: 2026-12-09
---

# 🎛️ Command Menu Panel & Fallback Engine (`commandMenuPanel.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts)

> [!NOTE]
> Centralized command-panel dispatcher supporting per-agent **Interactive Buttons vs Legacy Text** toggling, automatic runtime fallback if WhatsApp rejects `<biz>` interactive payloads, and **Hybrid Clean-Panel** anti-clutter mode (auto-deleting superseded bot interactive menus and editing Legacy plain-text menus in-place within WhatsApp's 15-minute `MESSAGE_EDIT` window).

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/repositories/agent.repository|agentRepository]], [[Hoshino-Backend/repositories/message.repository|messageRepository]], [[Hoshino-Backend/services/analytics|analytics]], [[Hoshino-Backend/services/wsManager|wsManager]], [[Hoshino-Backend/utils/logger|logger]]
- **External**: `baileys` (`AnyMessageContent`, `WAMessage`, `WAMessageKey`), `node-cache`
- **Consumers**: [[Hoshino-Backend/commands/owner/buttonmode|buttonmode.ts]], [[Hoshino-Backend/commands/utility/help|help.ts]], [[Hoshino-Backend/commands/utility/btntest|btntest.ts]], [[Hoshino-Backend/commands/bluearchive/momotalk|momotalk.ts]], [[Hoshino-Backend/commands/bluearchive/gacha|gacha.ts]], [[Hoshino-Backend/commands/bluearchive/raid|raid.ts]]

---

## 📦 Exported Types & Functions
- **`PanelUpdateMode`**: `"hybrid" | "new"`
- **`PendingInteractiveAckEntry`** / **`PendingAckStore`**: 15-second TTL registry tracking recently dispatched `<biz>` interactive panels by `${agentId}:${msgId}` (`buildPendingAckKey()`) so asynchronous server NACKs (`WAMessageStatus.ERROR`, e.g. `479`) can recover cleanly.
- **`handleInteractiveSendNackFallback(params, deps?)`**: Atomically consumes the pending entry on `WAMessageStatus.ERROR`, clears any rejected message ID from `panelMemoryCache`, logs warning + `interactive_menu_fallback` telemetry (`async_nack_<code>`), and sends `legacyContent` cleanly via `sock.sendMessage()`.
- **`WHATSAPP_EDIT_WINDOW_MS`**: `14 * 60 * 1000` (safe margin inside WhatsApp's 15-minute `MESSAGE_EDIT` window).
- **`CommandMenuSpec`**: `{ flowKey, interactivePayload, legacyContent, trackPanel?, cleanupPreviousOnReplace?, scope? }` (`scope` defaults to `"user"` so group members never delete or overwrite each other's active menus).
- **`resolveAgentInteractionConfig(agentId)`**: Reads `interactiveButtonsEnabled` and `panelUpdateMode` from cached PostgreSQL agent settings.
- **`canEditPanelInPlace({ prev, nextPlainText, panelUpdateMode, now? })`**: Verifies `panelUpdateMode === "hybrid"`, plain-text prior/next payloads, `fromMe !== false`, and age `< 14m`.
- **`truncateButtonLabel(text, maxLen = 22)`** & **`extractPlainTextFromContent(content)`** & **`buildPanelCacheKey(...)`**: Deterministic formatting and actor-scoped panel cache keying.
- **`sendCommandMenu(ctx, spec, deps?)`**:
  1. When `interactiveButtonsEnabled` is `false`, edits the previous tracked plain-text panel in-place when eligible (`{ text, edit: prev.key }`) and syncs PostgreSQL + `wsManager`, falling back cleanly to `ctx.reply(spec.legacyContent)` if editing is ineligible or rejected.
  2. When `interactiveButtonsEnabled` is `true`, dispatches `spec.interactivePayload` and registers a 15-second pending ACK entry; if sending throws immediately OR WhatsApp rejects asynchronously (`WAMessageStatus.ERROR` / `479`), emits `interactive_menu_fallback` analytics telemetry and automatically delivers `spec.legacyContent`.
  3. After a replacement panel is sent cleanly in `"hybrid"` mode (`cleanupPreviousOnReplace !== false`), deletes the bot's superseded interactive menu (`{ delete: prev.key }`) and synchronizes DB/Web Console (`deleted: true`).
