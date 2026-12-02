---
id: TASK-011
status: solved
tags: [task, solved, backend, frontend, baileys, socket, call, privacy, presence, status]
aliases: [TASK-011, Socket Call Privacy & Status Automation]
created: 2026-12-02
updated: 2026-12-02
---

# ✅ `TASK-011`: Socket, Call, Privacy, Presence & Status Automation

> **Status**: ✅ Solved *(Awaiting user runtime WhatsApp verification)*
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Scope
- Implemented Category 4 across `Hoshino-Backend` and `Hoshino-Frontend` (bringing total commands from `77` to **`80`**, with **`5`** in `owner/`):
  1. **Anti-Call Protection**: Subscribed `events.call` in [[Hoshino-Backend/modules/baileys/socket|socket.ts]] -> `handleIncomingCalls()` rejecting `"offer"` calls, sending rate-limited notices, and optionally auto-blacklisting & WA-blocking repeat callers.
  2. **Live Presence & Auto-Read**: Wired `typingIndicator` (`composing` vs `recording` refreshed every 8s and paused in `finally`) via `withCommandPresence()` in [[Hoshino-Backend/services/commandLoader|commandLoader.ts]], and wired `autoRead` (`readMessages`) in [[Hoshino-Backend/modules/baileys/handlers/message.handler|message.handler.ts]].
  3. **Block Sync, Privacy & Bot Profile**: Upgraded [[Hoshino-Backend/commands/owner/blacklist|blacklist.ts]] & [[Hoshino-Backend/commands/owner/whitelist|whitelist.ts]] to sync `sock.updateBlockStatus()`, added [[Hoshino-Backend/commands/owner/privacy|privacy.ts]] and [[Hoshino-Backend/commands/owner/botprofile|botprofile.ts]].
  4. **WhatsApp Status (`status@broadcast`)**: Added auto-view + auto-react Story automation (`handleIncomingStatusBroadcast()`) and Story publishing via [[Hoshino-Backend/commands/owner/story|story.ts]] and `POST /api/agents/:id/story` in [[Hoshino-Backend/routes/agents|agents.ts]].
  5. **Settings UI Parity**: Extended [[Hoshino-Backend/utils/db|db.ts]], [[Hoshino-Backend/repositories/agent.repository|agent.repository.ts]] (`findAgentByIdCached`), [[Hoshino-Frontend/types|Hoshino-Frontend/src/types.ts]], and [[Hoshino-Frontend/components/settings/GeneralSettingsTab|GeneralSettingsTab.tsx]].

## ✅ Verification Log
- `Hoshino-Backend`: `bunx biome check` (13 files), `bun run typecheck`, `bunx biome lint .` (138 files), and `bun test` (`19 pass, 0 fail, 158 expect() calls` across 5 files including `tests/socketAutomations.test.ts`).
- `Hoshino-Frontend`: `bun run typecheck`, `bun run lint` (`0 errors`), and `vite build` (`dist/` compiled cleanly).
- `docs/`: Obsidian links audited via `resolve-path.ts --audit`.
