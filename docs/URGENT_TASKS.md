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
- **Status**: Open (Exact VPS Logs & DB Evidence Captured — Investigation Pending)
- **Symptom**:
  - After a server restart, the WhatsApp socket stops accepting/executing commands from the latest incoming WhatsApp messages, and the latest incoming messages fail to load/appear.
  - Sending messages directly from the Web Console / socket (`POST /api/agents/:id/messages` -> `socketManager.sendMessage`) still works and delivers normally (and even self-sent `.ping` via Web Console triggers `commandLoader`).
- **Observed Production Evidence (VPS `2026-12-08`)**:
  1. **PM2 / App Timeline (`Hoshino-Backend/logs/2026-12-08.log` & `/root/.pm2/logs/hoshino-backend-out.log`, UTC timestamps; host is UTC+7)**:
     ```text
     # System boot at 20:07 WIB (13:07 UTC)
     2026-12-08 13:07:48.742 ℹ INFO   [/modules/baileys/socket.ts] Booting agent [agent_nay] (status: connected)...
     2026-12-08 13:07:54.224 ⚙ SYSTEM [/modules/baileys/utils/waVersion.ts] Resolved live WA Web version (sw.js): 2.3000.1057904940
     2026-12-08 13:07:57.451 ⚙ SYSTEM [/modules/baileys/handlers/connection.handler.ts] Agent [agent_nay] connection opened successfully
     2026-12-08 13:09:43.230 ⚙ SYSTEM [/modules/baileys/handlers/connection.handler.ts] Agent [agent_nay] connection closed manually. Reconnect skipped.
     2026-12-08 13:09:45.989 ⚙ SYSTEM [/modules/baileys/handlers/connection.handler.ts] Agent [agent_nay] connection opened successfully
     2026-12-08 13:10:17.642 ⚙ SYSTEM [/services/wsManager.ts] Client subscribed to real-time events for agent [agent_nay]
     2026-12-08 13:10:20.797 ✖ ERROR  [/modules/baileys/socket.ts] Failed to download media for message 3EB0978C321C5BBCFC7F2D: Error: Unable to connect. Is the computer able to access the url?
     2026-12-08 13:16:09.518 ⚙ SYSTEM [process] Shutting down — flushing log stream
     2026-12-08 13:16:20.759 ℹ INFO   [/modules/baileys/socket.ts] Booting agent [agent_nay] (status: connected)...
     2026-12-08 13:16:23.190 ⚙ SYSTEM [/modules/baileys/handlers/connection.handler.ts] Agent [agent_nay] connection opened successfully
     2026-12-08 13:21:30.697 ⚙ SYSTEM [/services/wsManager.ts] Client subscribed to real-time events for agent [agent_nay]
     2026-12-08 13:22:02.533 ℹ INFO   [/commands/general/ping.ts] [CMD-EXEC] Executing ping command for 6283199219663@s.whatsapp.net in 120363315347805879@g.us
     2026-12-08 13:22:02.972 ℹ INFO   [/services/commandLoader.ts] [agent_nay] Command "ping" executed for 6283199219663@s.whatsapp.net in 120363315347805879@g.us
     ```
  2. **PM2 Error Log (`/root/.pm2/logs/hoshino-backend-error.log`, `238` lines total — raw `libsignal` & Bun `ws` stderr without timestamps)**:
     ```text
     # Lines 69-79:
     Closing open session in favor of incoming prekey bundle
     Failed to decrypt message with any known session...
     Session error:MessageCounterError: Key used already or never filled MessageCounterError: Key used already or never filled
         at doDecryptWhisperMessage (/root/Hoshino/Hoshino-Backend/node_modules/libsignal/src/session_cipher.js:236:30)
         at decryptWithSessions (/root/Hoshino/Hoshino-Backend/node_modules/libsignal/src/session_cipher.js:147:40)
         at <anonymous> (/root/Hoshino/Hoshino-Backend/node_modules/libsignal/src/session_cipher.js:171:39)
         at processTicksAndRejections (native:7:39)

     # Lines 149-238 (post-restart activity):
     Closing open session in favor of incoming prekey bundle
     Decrypted message with closed session.   # repeated ~40x (lines 152-188, 226-228)
     Closing open session in favor of incoming prekey bundle   # repeated 5x (lines 191-195)
     [bun] Warning: ws.WebSocket 'upgrade' event is not implemented in bun
     [bun] Warning: ws.WebSocket 'unexpected-response' event is not implemented in bun
     ```
  3. **PostgreSQL State Snapshot (`2026-12-08 20:38 WIB` / `13:38 UTC`)**:
     - `public.messages`: Latest incoming (`from_me = f`) message is from `2026-12-08 17:45:51+07` (`10:45:51Z`). After the `20:07`/`20:16` WIB restarts, **only** Web Console outbound messages (`from_me = t`, `sender = 6283199219663:34@s.whatsapp.net` at `20:10:37`, `20:21:50`, `20:21:58`, `20:22:02+07`) and the `.ping` reply (`20:22:02+07`) were persisted; **zero** new incoming WhatsApp messages were saved.
     - `public.analytics_events`: `26` offline-buffered `message_received` / `message_sent` events flushed at `2026-12-08 20:16:51.838–20:16:52.809+07` (for those `17:44–17:45+07` messages), followed by **zero** `message_received` events afterwards.
     - `auth.credentials`: `updated_at` continued advancing up to `2026-12-08 20:36:22.588601+07`, and `auth.keys` (`sender-*` at `20:22:03+07`, `device-list-*` at `20:21:50+07`, `session-*` at `20:16:25+07`) still updates on outbound sends, confirming the socket stayed `"connected"` while inbound `messages.upsert` / decryption / offline sync stopped delivering new messages.
  4. **Logging Blind Spot (`baileysLogger`)**:
     - In [[Hoshino-Backend/modules/baileys/socket|socket.ts]] ([socket.ts](../Hoshino-Backend/src/modules/baileys/socket.ts#L52)), `const baileysLogger = P({ level: "silent" })` suppresses all internal Baileys warnings/errors (`messages.upsert` decryption failures, `Bad MAC`, `No matching sessions`, retry receipts, `offline` / `historySync`, and `ev.process` errors) from both `Hoshino-Backend/logs/*.log` and PM2 stdout.
- **Investigation Scope**:
  - [[Hoshino-Backend/modules/baileys/socket|socket.ts]] ([socket.ts](../Hoshino-Backend/src/modules/baileys/socket.ts)) — `baileysLogger` (`level: "silent"`), `startSock()`, `sock.ev.process`, `makeCacheableSignalKeyStore`, `msgRetryCounterCache`, and post-restart session/offline-node initialization
  - [[Hoshino-Backend/modules/baileys/auth|auth.ts]] ([auth.ts](../Hoshino-Backend/src/modules/baileys/auth.ts)) — `usePostgresAuthState()` Signal key/session persistence & caching across restarts (`session`, `sender-key`, `app-state-sync-key`, `lid-mapping`)
  - [[Hoshino-Backend/modules/baileys/handlers/connection.handler|connection.handler.ts]] ([connection.handler.ts](../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts)) — `handleConnectionUpdate()` post-restart connection open/reconnect lifecycle
  - [[Hoshino-Backend/modules/baileys/handlers/message.handler|message.handler.ts]] ([message.handler.ts](../Hoshino-Backend/src/modules/baileys/handlers/message.handler.ts)) — `handleMessagesUpsert()` (`notify` vs `append` / offline catchup), DB save, `wsManager.broadcast("message_new")`, and `commandLoader.executeMessage()`
  - [[Hoshino-Backend/services/wsManager|wsManager.ts]] ([wsManager.ts](../Hoshino-Backend/src/services/wsManager.ts)) & [[Hoshino-Backend/routes/messages|messages.ts]] ([messages.ts](../Hoshino-Backend/src/routes/messages.ts)) — web socket direct send path vs inbound message sync/loading
- **Acceptance Criteria**:
  - [ ] Expose Baileys error/warn logs (instead of silent logger) or surface decryption/sync errors to app logger & Crashlytics so `MessageCounterError` / session failures are observable.
  - [ ] Reproduce and fix why incoming WhatsApp messages (`from_me = false`) stop arriving/decrypting after server restart while outbound `sendMessage` still works.
  - [ ] Latest incoming WhatsApp messages load reliably in DB/Web Console and trigger commands immediately after server restart.
  - [ ] Outbound direct web socket sending remains intact.
  - [ ] Backend checks (`bun run typecheck`, `bun run lint`, `bun test`) pass and root cause is archived to `docs/memory/` before clearing this item.
