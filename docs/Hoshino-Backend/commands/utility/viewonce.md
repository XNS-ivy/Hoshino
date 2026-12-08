---
tags: [memory, backend, commands, utility, viewonce]
aliases: [viewonce command, rvo command, unblur]
updated: 2026-12-08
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
1. Verifies `ctx.getQuotedMessage()` exists and calls `revealViewOnceMedia(..., strictViewOnceOnly: false)`.
2. Classifies expected missing/expired WhatsApp media descriptors via `isExpectedUnavailableViewOnceError()` as `logger.warn` (preventing false-positive Crashlytics errors), while logging unexpected failures via `logger.error`.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/viewOnceHelper|viewOnceHelper.ts]], [[Hoshino-Backend/utils/logger|logger.ts]]
