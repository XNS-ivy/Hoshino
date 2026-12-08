---
tags: [urgent, tasks, queue, hoshino]
aliases: [Urgent Tasks, Active Urgent Queue]
updated: 2026-12-08
---

# Hoshino — Active Urgent Tasks

> [!NOTE]
> Single source of truth for ad-hoc urgent bugs, production blockers, and immediate hotfixes. Planned multi-phase features remain tracked in [[tasks/README|Task Tracker Hub (`docs/tasks/`)]].
> Per [urgent-tasks-rule.md](../.agents/rules/urgent-tasks-rule.md), completed urgent items MUST be deleted immediately after archiving root cause and verification notes into [[MEMORY|docs/MEMORY.md]] / `docs/memory/`.

---

## Active Queue

### `URGENT-001` (P0) — Socket Fails to Receive/Load Latest Messages & Commands After Server Restart

- **Reported**: 2026-12-08
- **Status**: Open (Investigation Pending)
- **Symptom**:
  - After a server restart, the WhatsApp socket stops accepting/executing commands from the latest incoming messages, and the latest messages fail to load/appear.
  - Sending messages directly from the web socket/console still works and delivers normally (indicating outbound `WASocket.sendMessage` works while inbound event processing, decryption/sync, or post-restart session/listener hydration is failing).
- **Investigation Scope**:
  - [[Hoshino-Backend/modules/baileys/socket|socket.ts]] ([socket.ts](../Hoshino-Backend/src/modules/baileys/socket.ts)) — `startSock()`, `sock.ev.process`, `makeCacheableSignalKeyStore`, `msgRetryCounterCache`, and post-restart session initialization
  - [[Hoshino-Backend/modules/baileys/auth|auth.ts]] ([auth.ts](../Hoshino-Backend/src/modules/baileys/auth.ts)) — `usePostgresAuthState()` Signal key/session persistence across restarts (e.g. `app-state-sync-key`, `session`, `sender-key` deserialization)
  - [[Hoshino-Backend/modules/baileys/handlers/connection.handler|connection.handler.ts]] ([connection.handler.ts](../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts)) — `handleConnectionUpdate()` post-restart connection open/reconnect lifecycle
  - [[Hoshino-Backend/modules/baileys/handlers/message.handler|message.handler.ts]] ([message.handler.ts](../Hoshino-Backend/src/modules/baileys/handlers/message.handler.ts)) — `handleMessagesUpsert()` DB persistence, `wsManager.broadcast("message_new")`, and `commandLoader.executeMessage()`
  - [[Hoshino-Backend/services/wsManager|wsManager.ts]] ([wsManager.ts](../Hoshino-Backend/src/services/wsManager.ts)) & [[Hoshino-Backend/routes/messages|messages.ts]] ([messages.ts](../Hoshino-Backend/src/routes/messages.ts)) — web socket direct send path vs inbound message sync/loading
- **Acceptance Criteria**:
  - [ ] Reproduce and identify root cause after a clean server restart.
  - [ ] Latest incoming WhatsApp messages load reliably in DB/Web Console and trigger commands immediately after server restart.
  - [ ] Outbound direct web socket sending remains intact.
  - [ ] Backend checks (`bun run typecheck`, `bun run lint`, `bun test`) pass and root cause is archived to `docs/memory/` before clearing this item.
