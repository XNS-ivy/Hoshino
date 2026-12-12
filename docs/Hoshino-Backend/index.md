---
tags: [memory, backend, entrypoint, elysia]
aliases: [Server Entrypoint, src/index.ts]
updated: 2026-12-11
---

# 🚀 Server Entrypoint (`src/index.ts`)

**Source Code**: [Hoshino-Backend/src/index.ts](../../Hoshino-Backend/src/index.ts)

> [!NOTE]
> Primary entrypoint for Hoshino Backend. Wires self-hosted Crashlytics & Analytics hooks into ElysiaJS and the global logger, registers CORS and all REST/WebSocket route modules, initializes PostgreSQL schemas, launches the automated maintenance loop, and boots active WhatsApp agent sessions.

---

## 📋 File Overview

- **Workspace Path**: `Hoshino-Backend/src/index.ts`
- **Runtime**: Bun (`bun run src/index.ts`) or embedded Node.js (`@elysiajs/node` adapter when `typeof Bun === "undefined"`, bootstrapped cleanly via [[Hoshino-Backend/utils/androidShim|androidShim.ts]])
- **Default Port**: `3040` (or configured via `PORT` env var)
- **Core Dependencies**:
  - `elysia`, `@elysiajs/cors`, `@elysiajs/node`
  - [[Hoshino-Backend/modules/baileys/socket|SocketManager]] — Multi-tenant Baileys engine
  - [[Hoshino-Backend/routes/agents|agentRoutes]] — `/api/agents`
  - [[Hoshino-Backend/routes/messages|messageRoutes]] — `/api/agents/:id/messages` & `/ws`
  - [[Hoshino-Backend/routes/database|databaseRoutes]] — `/api/database` (stats, logs, prune, vacuum, cross-agent migration)
  - [[Hoshino-Backend/routes/cookies|cookieRoutes]] — `/api/cookies` (dynamic `*-cookie.txt` CRUD)
  - [[Hoshino-Backend/routes/crashlytics|crashlyticsRoutes]] — `/api/crashlytics`
  - [[Hoshino-Backend/routes/analytics|analyticsRoutes]] — `/api/analytics`
  - [[Hoshino-Backend/routes/system|systemRoutes]] — `/api/system/version` (OTA health & runtime version snapshot)
  - [[Hoshino-Backend/utils/frontendHost|frontendHost]] — Optional static SPA serving from `HOSHINO_FRONTEND_DIR`
  - [[Hoshino-Backend/services/crashlytics|crashlytics]] — Self-hosted crash aggregation
  - [[Hoshino-Backend/services/analytics|analytics]] — Self-hosted Firebase-style analytics
  - [[Hoshino-Backend/services/databaseMaintenance|databaseMaintenance]] — 6-hour retention scheduler
  - [[Hoshino-Backend/utils/logger|logger]] — Global logger with Crashlytics breadcrumb/error hooks
  - Related MOC: [[Hoshino-Backend/README|Hoshino Backend MOC]] | [[Hoshino-Backend/modules/baileys/README|Baileys MOC]] | [[Hoshino-Backend/routes/README|Routes MOC]] | [[Hoshino-Backend/services/README|Services MOC]] | [[Hoshino-Backend/repositories/README|Repositories MOC]]

---

## ⚙️ Execution Flow & Lifecycle

```mermaid
sequenceDiagram
    participant Main as src/index.ts
    participant Logger as Logger
    participant Elysia as Elysia HTTP Server
    participant SM as SocketManager
    participant Maint as DatabaseMaintenance
    participant DB as PostgreSQL

    Main->>Logger: setBreadcrumbHook() & setCrashHook() -> Crashlytics
    Main->>Elysia: Register cors(), HTTP analytics hooks, onError -> Crashlytics
    Main->>Elysia: Mount agentRoutes, messageRoutes, databaseRoutes, crashlyticsRoutes, analyticsRoutes
    Main->>Elysia: listen(PORT)
    Main->>SM: socketManager.initDatabase()
    SM->>DB: Initialize auth schema, agents, chats, BA, database_settings, crashlytics & analytics tables
    Main->>Maint: databaseMaintenance.start()
    Main->>SM: socketManager.bootAllAgents()
```

---

## 🔍 Helpers & Middleware Hooks

### `normalizeApiRoute(pathname: string): string`
- Replaces dynamic path segments (`/api/agents/:id`, `/chats/:jid`, `/groups/:jid`, `/sensei/:userJid`, `/owners/:userJid`, `/blacklist/:userJid`, `/autodelete/:userJid`, `/messages/:msgId`, `/issues/:id`, `/api/cookies/:platform`) so HTTP analytics groups routes cleanly.

### `shouldSkipHttpAnalytics(method: string, pathname: string): boolean`
- Skips `OPTIONS`, `/`, `/favicon.ico`, `/api/analytics/*`, and `/api/crashlytics/summary` to prevent dashboard polling loops from polluting HTTP latency charts.

### Elysia Hooks & Hardening
- **CORS & Security Headers**: Supports optional comma-separated `CORS_ORIGINS` allowlist and sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, and `Referrer-Policy: no-referrer` on responses.
- **`.onRequest`**: Records high-resolution start time (`performance.now()`) in `requestStartTimes: WeakMap<Request, number>`.
- **`.onAfterHandle`**: Captures HTTP `>= 500` `{ success: false, message }` route failures (excluding `/api/crashlytics`) and dispatches redacted semantic Crashlytics issues automatically.
- **`.onAfterResponse`**: Computes latency and emits `api_request` via [[Hoshino-Backend/services/analytics|analytics.track()]] with `{ method, route, statusCode }` and inferred `agentId`.
- **`setCrashHook`**: Extracts `agentId` from both `Agent [id]` and leading `[agent_id]` prefixes.
- **`.onError`**: Captures non-404 Elysia HTTP/validation errors into [[Hoshino-Backend/services/crashlytics|crashlytics.reportCrash()]] (`platform: "http"`).
- **Graceful Shutdown (`SIGINT` / `SIGTERM`)**: Registers idempotent `process.once` handlers with a 5s unref'd failsafe timeout, stops `reminderScheduler` and `databaseMaintenance`, awaits [[Hoshino-Backend/modules/baileys/socket|socketManager.shutdownAll()]] (ending sockets cleanly and flushing `PostgresAuth`), flushes `analytics.flush()`, closes the log file stream via `logger.closeStream()`, and exits `0`.
