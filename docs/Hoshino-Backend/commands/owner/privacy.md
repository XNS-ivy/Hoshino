---
tags: [memory, backend, commands, owner, privacy, automation]
aliases: [privacy command, privasi, waprivacy]
updated: 2026-12-02
---

# 🛡️ `privacy` (`privacy.ts`)

**Source Code**: [Hoshino-Backend/src/commands/owner/privacy.ts](../../../../Hoshino-Backend/src/commands/owner/privacy.ts)

> [!NOTE]
> Allows Bot Owners to inspect live WhatsApp privacy settings and configure both WhatsApp server privacy controls and agent socket automations (`anticall`, `anticallban`, `autoread`, `typing`, `readstatus`, `reactstatus`).

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `privacy`, `privasi`, `waprivacy`
- **Category**: `owner`
- **Access**: `"owner"` (`access: "owner"`)
- **Flags**: `textOnly: true`

## ⚙️ Execution Logic
1. Without arguments: queries `ctx.sock.fetchPrivacySettings(true)`, `ctx.sock.fetchBlocklist()`, and `agentRepository.findAgentByIdCached(ctx.agentId)`, formatting all active values via [[Hoshino-Backend/modules/baileys/utils/socketAutomations|formatPrivacySummaryCard()]].
2. With `<setting> <value>`: dispatches via `executePrivacyOrAutomationUpdate(ctx.sock, setting, value)` and persists `patch` via `agentRepository.updateAgent()` for socket automation flags.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/socketAutomations|socketAutomations.ts]], [[Hoshino-Backend/repositories/agent.repository|agentRepository]], [[Hoshino-Backend/utils/logger|logger.ts]]
