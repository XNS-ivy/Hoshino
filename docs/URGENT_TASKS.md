---
tags: [urgent, tasks, queue, hoshino]
aliases: [Urgent Tasks, Active Urgent Queue]
updated: 2026-12-09
---

# Hoshino — Active Urgent Tasks

> [!NOTE]
> Single source of truth for ad-hoc urgent bugs, production blockers, and immediate hotfixes. Planned multi-phase features remain tracked in [[tasks/README|Task Tracker Hub (`docs/tasks/`)]].
> Per [urgent-tasks-rule.md](../.agents/rules/urgent-tasks-rule.md), completed urgent items MUST be deleted immediately after archiving root cause and verification notes into [[MEMORY|docs/MEMORY.md]] / `docs/memory/`.

---

## Active Queue

### `URGENT-002` (P0) — Baileys `offline_batch` Drain Stall After Restart/Reconnect (`Buffer timeout reached, auto-flushing`)

- **Reported**: 2026-12-09 (`02:02 WIB`, following `f46bc6a` / `22663f1` deployment on VPS)
- **Status**: Open (Root Cause Confirmed on VPS — Code Fix Pending)
- **Symptom**:
  - Even after `f46bc6a` hardened `PostgresAuth`, shutdown flushing, and `baileysLogger`, reconnecting or restarting the server still produces the exact same symptom:
    - Inbound WhatsApp messages and commands fail to load/trigger in real time.
    - Each reconnect/restart only replays a small slice of hours-old backlog (`~24–37` messages) ~30 seconds after boot, then stalls again.
    - Direct outbound sends from the Web Console (`POST /api/agents/:id/messages` -> `socketManager.sendMessage`) still succeed and deliver normally.
- **Verified Root Cause (`baileys@7.0.1` / internal `7.0.0-rc14` in `Hoshino-Backend/node_modules/baileys/lib/Socket/socket.js:805-841`)**:
  - `f46bc6a`'s [[Hoshino-Backend/modules/baileys/utils/baileysLogger|baileysLogger.ts]] exposed the exact warning on **every** boot and reconnect in `Hoshino-Backend/logs/2026-12-08.log`:
    ```text
    2026-12-08 18:05:43.981 ⚠ WARN   [/modules/baileys/baileys] [agent_nay] Buffer timeout reached, auto-flushing
    2026-12-08 18:47:14.566 ⚠ WARN   [/modules/baileys/baileys] [agent_nay] Buffer timeout reached, auto-flushing
    2026-12-08 18:59:29.201 ⚠ WARN   [/modules/baileys/baileys] [agent_nay] Buffer timeout reached, auto-flushing
    2026-12-08 19:00:23.900 ⚠ WARN   [/modules/baileys/baileys] [agent_nay] Buffer timeout reached, auto-flushing
    ```
  - **Mechanism**:
    1. On socket start (`socket.js:826`), Baileys calls `ev.buffer()` (`didStartBuffer = true`, 30s timeout) and waits for `CB:ib,,offline` (`socket.js:832`) to call `ev.flush()`.
    2. When WhatsApp sends `CB:ib,,offline_preview` (`socket.js:805-812`), Baileys sends `<ib><offline_batch count="100"/></ib>` **only once**.
    3. Because the VPS had ~4.5 hours of downtime (`15:38–20:07 WIB`), WhatsApp's server-side offline queue holds >100 stanzas (messages + receipts + notifications). WhatsApp delivers only the first 100 stanzas and waits indefinitely for the client to request the next `offline_batch` before sending `CB:ib,,offline` or live traffic.
    4. Because Baileys never requests subsequent batches, `CB:ib,,offline` never arrives, `ev.buffer()` stalls for 30s until `Buffer timeout reached, auto-flushing` fires, and the backlog advances only ~24–37 messages per reconnect:
       - `01:05:44–45 WIB` (`18:05:43Z`): flushed `24` events, then stalled.
       - `01:47:14–16 WIB` (`18:47:14Z`): flushed `30` events, then stalled.
       - `01:59:29–33 WIB` (`18:59:29Z`): flushed `37` events containing old `20:00–20:11 WIB` messages (`.daily` `20:00:45`, `.menu` `20:09:24`, `.ping` `20:11:01`), then stalled.
       - `02:00:24–25 WIB` (`19:00:23Z`): flushed `34` events containing old `20:21–20:53 WIB` messages (including `.ping` `20:23:00`), then stalled again — leaving `20:54 WIB` through `02:00+ WIB` still trapped in WhatsApp's offline queue.
  - *(Secondary observation)*: `2026-12-08 19:04:00.081Z` `[agent_nay] timed out waiting for message (msgId=41187.7260-24)` correlated with a 60s timeout on `GET /api/agents/:id/avatar` (`02:04:00.083+07`, `404`), separate from the `offline_batch` drain stall.
- **Proposed Fix**:
  - In [[Hoshino-Backend/modules/baileys/socket|socket.ts]] ([socket.ts](../Hoshino-Backend/src/modules/baileys/socket.ts)), attach a bounded `sock.ws` listener on `CB:ib,,offline_preview` / `CB:ib,,offline` (or upgrade Baileys past the upstream `offline_batch` drain fix) to keep requesting `<ib><offline_batch count="100"/></ib>` until `CB:ib,,offline` arrives or the socket closes, so the entire offline backlog drains cleanly on connect without stalling at 100 stanzas.
- **Acceptance Criteria**:
  - [ ] On connect/reconnect with >100 queued offline stanzas, subsequent `offline_batch` requests drain the full queue until `CB:ib,,offline` fires without hitting the 30s `Buffer timeout reached, auto-flushing` stall.
  - [ ] Latest incoming WhatsApp messages load immediately in DB/Web Console and trigger commands after server restart or manual reconnect.
  - [ ] Outbound direct web socket sending remains intact.
  - [ ] Backend checks (`bun run typecheck`, `bun run lint`, `bun test`) pass and root cause is archived to `docs/memory/` before clearing this item.
