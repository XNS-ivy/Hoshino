---
tags: [memory, backend, baileys, afk]
aliases: [AfkHelper, handlePassiveAfk, formatAfkDuration]
updated: 2026-12-02
---

# 💤 Passive AFK Helper (`afkHelper.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/afkHelper.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/afkHelper.ts)

> [!NOTE]
> Passive WhatsApp message hook that clears AFK status when an AFK user becomes active again and notifies senders mentioning/replying to AFK members with per-chat cooldown throttling.

---

## 🔗 Dependencies
- **External**: `baileys`, `node-cache`
- **Internal**: [[Hoshino-Backend/repositories/productivity.repository|productivityRepository]], [[Hoshino-Backend/repositories/command.repository|commandRepository]], [[Hoshino-Backend/utils/logger|logger]]
- **Consumers**: [[Hoshino-Backend/services/commandLoader|CommandLoader]]

---

## 🔧 Functions
- **`formatAfkDuration(since: Date | string, now = new Date()): string`**: Formats elapsed AFK durations into concise units (`25s`, `15m`, `2h 20m`, `1d 2h`).
- **`handlePassiveAfk(params): Promise<void>`**:
  1. Auto-clears sender's AFK across all identities when `!isAfkCommand` and sends welcome-back summary.
  2. Extracts mentioned & quoted JIDs, resolves LID/PN aliases via `sock.signalRepository?.lidMapping`, checks `productivityRepository.getAfkForIdentities()`, and emits a throttled (60s `NodeCache` per `(agentId, chatJid, afkUser)`) AFK status notice.
