---
tags: [moc, backend, internal-memory]
aliases: [Backend Architecture Hub, Hoshino-Backend MOC]
updated: 2026-12-09
---

# ⚙️ Hoshino Backend - Internal Memory MOC

> **Source Directory**: [Hoshino-Backend/src](../../Hoshino-Backend/src/)
> **Parent Vault**: [[README|Workspace Root MOC]]

> [!NOTE]
> The Hoshino Backend is built on the **Bun runtime** and **Elysia.js**, interfacing with multi-tenant WhatsApp sockets via **Baileys** and **PostgreSQL**. Every directory under `Hoshino-Backend/src/` mirrors 1:1 into `docs/Hoshino-Backend/`.

---

## 🏛️ Core Architectural Principles

> [!IMPORTANT]
> **Single-Responsibility Command Architecture (`src/commands/<category>/<command>.ts`)**:
> - **1 Purpose = 1 Command File**: Every distinct user-facing command lives in its own dedicated `.ts` file (e.g., `gacha.ts`, `daily.ts`, `spark.ts`, `mystudent.ts`, `eleph.ts`, `upgrade.ts`, `inventory.ts`, `squad.ts`, `raid.ts`, `weeklyboss.ts`).
> - **Synonyms Only in `name: string[]`**: Triggers inside a single `ICommand` are strictly synonyms of the **same** action (`["gacha", "pull"]`, `["squad", "party"]`). Never bundle unrelated commands into one file that branches on `ctx.commandName`.
> - **Shared Domain Helpers**: Common domain helpers (`resolveCanonicalSensei`, `findOwnedStudentByQuery`, `resolveSenseiSquad`, `getRaidBosses`) are exported cleanly and reused across sibling command modules.

---

## 🗂️ Module & File Reference Map

### 1. Core Entrypoint & Shared Types
- [[Hoshino-Backend/index|index.ts]] ([source](../../Hoshino-Backend/src/index.ts)): Server bootstrap, CORS, HTTP analytics/crashlytics hooks, Elysia route mounting, and graceful `SIGINT`/`SIGTERM` telemetry flush.
- [[Hoshino-Backend/types/README|types/]] — [[Hoshino-Backend/types/command|command.ts]] ([source](../../Hoshino-Backend/src/types/command.ts)): `MessageKind`, `ParsedQuotedMessage`, `CommandContext`, and `ICommand` contracts.

### 2. Baileys Engine (`src/modules/baileys/`)
Category MOC: [[Hoshino-Backend/modules/baileys/README|modules/baileys/README]]
- [[Hoshino-Backend/modules/baileys/types|types.ts]] ([source](../../Hoshino-Backend/src/modules/baileys/types.ts)): `AgentStatus`, `AgentSession`, `CreateAgentDTO`.
- [[Hoshino-Backend/modules/baileys/socket|socket.ts]] ([source](../../Hoshino-Backend/src/modules/baileys/socket.ts)): Singleton `SocketManager` managing multi-tenant WhatsApp socket lifecycle.
- [[Hoshino-Backend/modules/baileys/auth|auth.ts]] ([source](../../Hoshino-Backend/src/modules/baileys/auth.ts)): PostgreSQL-backed Baileys auth state adapter (`usePostgresAuthState`).
- [[Hoshino-Backend/modules/baileys/handlers/README|handlers/]] ([[Hoshino-Backend/modules/baileys/handlers|overview]]): [[Hoshino-Backend/modules/baileys/handlers/connection.handler|connection.handler.ts]], [[Hoshino-Backend/modules/baileys/handlers/message.handler|message.handler.ts]], [[Hoshino-Backend/modules/baileys/handlers/group.handler|group.handler.ts]].
- [[Hoshino-Backend/modules/baileys/utils/README|utils/]] ([[Hoshino-Backend/modules/baileys/utils|overview]]): [[Hoshino-Backend/modules/baileys/utils/afkHelper|afkHelper.ts]], [[Hoshino-Backend/modules/baileys/utils/albumHelper|albumHelper.ts]], [[Hoshino-Backend/modules/baileys/utils/baileysLogger|baileysLogger.ts]], [[Hoshino-Backend/modules/baileys/utils/chatConsoleHelper|chatConsoleHelper.ts]], [[Hoshino-Backend/modules/baileys/utils/groupHelper|groupHelper.ts]], [[Hoshino-Backend/modules/baileys/utils/groupModeration|groupModeration.ts]], [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|interactiveMessages.ts]], [[Hoshino-Backend/modules/baileys/utils/messageParser|messageParser.ts]], [[Hoshino-Backend/modules/baileys/utils/offlineBatchDrain|offlineBatchDrain.ts]], [[Hoshino-Backend/modules/baileys/utils/progressMessage|progressMessage.ts]], [[Hoshino-Backend/modules/baileys/utils/socketAutomations|socketAutomations.ts]], [[Hoshino-Backend/modules/baileys/utils/soundSticker|soundSticker.ts]], [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]], [[Hoshino-Backend/modules/baileys/utils/viewOnceHelper|viewOnceHelper.ts]], [[Hoshino-Backend/modules/baileys/utils/waVersion|waVersion.ts]].

### 3. Business Services (`src/services/`)
Category MOC: [[Hoshino-Backend/services/README|services/README]]
- [[Hoshino-Backend/services/commandLoader|commandLoader.ts]] ([source](../../Hoshino-Backend/src/services/commandLoader.ts)): Dynamic loader, 3-layer security pipeline, sliding-window anti-spam/auto-blacklist, and latency telemetry.
- [[Hoshino-Backend/services/contextBuilder|contextBuilder.ts]] ([source](../../Hoshino-Backend/src/services/contextBuilder.ts)): High-performance `CommandContext` builder with lazy resolvers.
- [[Hoshino-Backend/services/wsManager|wsManager.ts]] ([source](../../Hoshino-Backend/src/services/wsManager.ts)): Real-time WebSocket connection manager & multi-agent event broadcaster.
- [[Hoshino-Backend/services/databaseMaintenance|databaseMaintenance.ts]] ([source](../../Hoshino-Backend/src/services/databaseMaintenance.ts)): 6-hour background scheduler for retention pruning of messages, crash logs, and analytics events.
- [[Hoshino-Backend/services/reminderScheduler|reminderScheduler.ts]] ([source](../../Hoshino-Backend/src/services/reminderScheduler.ts)): Background scheduler dispatching persistent agent reminders when due.
- [[Hoshino-Backend/services/crashlytics|crashlytics.ts]] ([source](../../Hoshino-Backend/src/services/crashlytics.ts)): Self-hosted PostgreSQL Crashlytics with SHA-256 fingerprint deduplication, breadcrumbs, and auto-reopen.
- [[Hoshino-Backend/services/analytics|analytics.ts]] ([source](../../Hoshino-Backend/src/services/analytics.ts)): Self-hosted Firebase-style Analytics engine (batched ingestion, Realtime 30m DebugView, retention, telemetry, Measurement Protocol keys).

### 4. Database Repositories (`src/repositories/`)
Category MOC: [[Hoshino-Backend/repositories/README|repositories/README]]
- [[Hoshino-Backend/repositories/agent.repository|agent.repository.ts]] ([source](../../Hoshino-Backend/src/repositories/agent.repository.ts)): Agent statuses, behavior & anti-spam cooldown settings.
- [[Hoshino-Backend/repositories/command.repository|command.repository.ts]] ([source](../../Hoshino-Backend/src/repositories/command.repository.ts)): Per-agent owners, blacklist, autodelete, command toggles, prefix, and group cooldown overrides.
- [[Hoshino-Backend/repositories/message.repository|message.repository.ts]] ([source](../../Hoshino-Backend/src/repositories/message.repository.ts)): Chat storage, message history, unread tracking, and push names.
- [[Hoshino-Backend/repositories/interactive.repository|interactive.repository.ts]] ([source](../../Hoshino-Backend/src/repositories/interactive.repository.ts)): Native Poll/Event payload persistence (`BufferJSON` `messageSecret`) and decrypted vote/RSVP aggregation.
- [[Hoshino-Backend/repositories/productivity.repository|productivity.repository.ts]] ([source](../../Hoshino-Backend/src/repositories/productivity.repository.ts)): Persistent user reminders, AFK status tracking, and group FAQ notes.
- [[Hoshino-Backend/repositories/database.repository|database.repository.ts]] ([source](../../Hoshino-Backend/src/repositories/database.repository.ts)): PostgreSQL storage health, pruning, media bloat purging, retention settings, and `VACUUM FULL`.
- [[Hoshino-Backend/repositories/migration.repository|migration.repository.ts]] ([source](../../Hoshino-Backend/src/repositories/migration.repository.ts)): Atomic cross-agent PostgreSQL data migration (`copy`/`move`, `overwrite`/`merge`).
- [[Hoshino-Backend/repositories/gacha.repository|gacha.repository.ts]] ([source](../../Hoshino-Backend/src/repositories/gacha.repository.ts)): Sensei profiles, Blue Archive economy rules, student progression, Raid/PvP records.
- [[Hoshino-Backend/repositories/momo.repository|momo.repository.ts]] ([source](../../Hoshino-Backend/src/repositories/momo.repository.ts)): MomoTalk chat sessions, Bond progression, and Memorial Lobby unlocks.

### 5. API Routes (`src/routes/`)
Category MOC: [[Hoshino-Backend/routes/README|routes/README]]
- [[Hoshino-Backend/routes/agents|agents.ts]] ([source](../../Hoshino-Backend/src/routes/agents.ts)): `/api/agents` REST endpoints for session lifecycle, settings, and Sensei / Blue Archive management.
- [[Hoshino-Backend/routes/messages|messages.ts]] ([source](../../Hoshino-Backend/src/routes/messages.ts)): `/api/agents/:id/messages` & WebSocket `/api/agents/:id/ws`.
- [[Hoshino-Backend/routes/database|database.ts]] ([source](../../Hoshino-Backend/src/routes/database.ts)): `/api/database/*` stats, maintenance, retention, and cross-agent migration.
- [[Hoshino-Backend/routes/cookies|cookies.ts]] ([source](../../Hoshino-Backend/src/routes/cookies.ts)): `/api/cookies/*` dynamic `*-cookie.txt` CRUD endpoints.
- [[Hoshino-Backend/routes/crashlytics|crashlytics.ts]] ([source](../../Hoshino-Backend/src/routes/crashlytics.ts)): `/api/crashlytics/*` issue summary, lifecycle, reporting, and test injection.
- [[Hoshino-Backend/routes/analytics|analytics.ts]] ([source](../../Hoshino-Backend/src/routes/analytics.ts)): `/api/analytics/*` ingestion, realtime, cohorts, telemetry queries, and app/key management.

### 6. Commands (`src/commands/`) — 93 Commands
Category MOC: [[Hoshino-Backend/commands/README|commands/README]] · Master Matrix: [[Hoshino-Backend/commands/commands|commands.md]]
- [[Hoshino-Backend/commands/bluearchive/README|bluearchive/]] (15) · [[Hoshino-Backend/commands/group/README|group/]] (33) · [[Hoshino-Backend/commands/utility/README|utility/]] (30) · [[Hoshino-Backend/commands/downloaders/README|downloaders/]] (7) · [[Hoshino-Backend/commands/owner/README|owner/]] (6) · [[Hoshino-Backend/commands/waifuImages/README|waifuImages/]] (2)

### 7. Utilities (`src/utils/`)
Category MOC: [[Hoshino-Backend/utils/README|utils/README]] ([[Hoshino-Backend/utils/utils|overview]])
- Core, Security & AI: [[Hoshino-Backend/utils/db|db.ts]] · [[Hoshino-Backend/utils/cookies|cookies.ts]] · [[Hoshino-Backend/utils/logger|logger.ts]] · [[Hoshino-Backend/utils/networkGuard|networkGuard.ts]] · [[Hoshino-Backend/utils/ytdlp|ytdlp.ts]] · [[Hoshino-Backend/utils/ai|ai.ts]]
- Blue Archive, Expressions & Media: [[Hoshino-Backend/utils/schaledb|schaledb.ts]] · [[Hoshino-Backend/utils/expressions|expressions.ts]] · [[Hoshino-Backend/utils/momotalkScraper|momotalkScraper.ts]] · [[Hoshino-Backend/utils/quoteSticker|quoteSticker.ts]] · [[Hoshino-Backend/utils/media|media.ts]] · [[Hoshino-Backend/utils/sticker|sticker.ts]] · [[Hoshino-Backend/utils/waifu|waifu.ts]]
- Downloaders: [[Hoshino-Backend/utils/youtube|youtube.ts]] · [[Hoshino-Backend/utils/tiktok|tiktok.ts]] · [[Hoshino-Backend/utils/instagram|instagram.ts]] · [[Hoshino-Backend/utils/twitter|twitter.ts]] · [[Hoshino-Backend/utils/facebook|facebook.ts]]
