---
tags: [memory, backend, commands, utility, viewonce]
aliases: [viewonce command, rvo command, unblur]
updated: 2026-12-09
---

# 🔓 `viewonce` (`viewonce.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/viewonce.ts](../../../../Hoshino-Backend/src/commands/utility/viewonce.ts)

> [!NOTE]
> Unwraps and re-sends replied WhatsApp ViewOnce photos, videos, and voice notes by delegating to the shared [[Hoshino-Backend/modules/baileys/utils/viewOnceHelper|viewOnceHelper.ts]] utility.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `rvo`, `readviewonce`, `viewonce`, `vo`, `unblur`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**: `rvo (replying to viewonce message)`, `viewonce (replying to viewonce message)`

## ⚙️ Execution Logic
1. Verifies `ctx.getQuotedMessage()` exists, checks `findStoredMessage(quoted.key.id, ctx.jid)` from [[Hoshino-Backend/modules/baileys/socket|socket.ts]], picks the richest payload via `selectBestViewOnceCandidate()`, and calls `revealViewOnceMedia(..., strictViewOnceOnly: false)`.
2. Classifies expected missing/expired or server-withheld WhatsApp ViewOnce media descriptors (`view_once_unavailable_fanout`, empty `mediaKey`, `404`/`410`) via `isExpectedUnavailableViewOnceError()` as `logger.warn` with a targeted user reply explaining companion privacy blocks vs expiry, while logging unexpected failures via `logger.error`.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/socket|socket.ts]], [[Hoshino-Backend/modules/baileys/utils/viewOnceHelper|viewOnceHelper.ts]], [[Hoshino-Backend/utils/logger|logger.ts]]
