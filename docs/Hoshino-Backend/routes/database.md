---
tags: [memory, backend, routes, elysia, database, storage]
aliases: [Database Routes, /api/database/]
updated: 2026-12-01
---

# 🛣️ Database Routes (`src/routes/database.ts`)

**Source Code**: [Hoshino-Backend/src/routes/database.ts](../../../Hoshino-Backend/src/routes/database.ts)

> [!NOTE]
> REST API endpoints under `/api/database` providing storage metrics, retention configurations, on-demand pruning, and VACUUM disk space reclamation.

---

## 1. Endpoints Specification

| Method | Endpoint | Description | Request Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/database/stats` | Fetches total DB disk size, table breakdown, row counts, log storage size, and active settings | None | `{ success: true, data: DatabaseStats }` |
| `GET` | `/api/database/settings` | Fetches current message & log retention policy | None | `{ success: true, data: DatabaseSettings }` |
| `PUT` | `/api/database/settings` | Updates automated message, log, and analytics retention settings | `{ autoPruneEnabled?, retentionDays?, maxMessagesPerChat?, cleanMediaBloat?, autoCleanLogsEnabled?, logRetentionDays?, autoPruneAnalyticsEnabled?, analyticsRetentionDays? }` | `{ success: true, data: DatabaseSettings }` |
| `GET` | `/api/database/logs` | Returns aggregated file log storage metrics and active files list | None | `{ success: true, data: LogStats }` |
| `POST` | `/api/database/logs/flush` | Prunes expired log files or flushes all historical logs | `{ retentionDays?: number, flushAll?: boolean }` | `{ success: true, data: FlushLogsResult, message: string }` |
| `POST` | `/api/database/clean` | Triggers manual message pruning or media bloat purge | `{ retentionDays?, maxMessagesPerChat?, purgeMediaOnly? }` | `{ success: true, data: PruneResult }` |
| `POST` | `/api/database/vacuum` | Runs `VACUUM FULL` to physically shrink table files on disk | `{ table?: string }` | `{ success: true, data: { success, durationMs, message } }` |
| `GET` | `/api/database/migrate/preview` | Returns side-by-side migratable row counts for source & target agents | Query: `sourceAgentId`, `targetAgentId` | `{ success: true, data: MigrationPreview }` |
| `POST` | `/api/database/migrate` | Atomically transfers agent-scoped DB records between agents (excluding `auth.credentials` & `auth.keys`) with optional source agent deletion | `{ sourceAgentId, targetAgentId, categories: { settings, blueArchive, chats }, conflictMode: "overwrite" \| "merge", transferMode: "copy" \| "move", deleteSourceAgent? }` | `{ success: true, data: MigrateAgentResult, message: string }` |

---

## 2. Dependencies & Error Handling
- [[Hoshino-Backend/repositories/database.repository|DatabaseRepository]]: Performs SQL queries, window CTE deletions, schema migrations, and `VACUUM` executions.
- [[Hoshino-Backend/repositories/migration.repository|MigrationRepository]]: Executes transactional cross-agent data migrations across settings, Blue Archive progression, and chat history tables.
- [[Hoshino-Backend/modules/baileys/socket|SocketManager]]: Sanitizes source/target IDs and executes optional `deleteSourceAgent` cleanup after a `"move"` migration.
- [[Hoshino-Backend/utils/logger|Logger]]: Provides `getLogStats()` and `flushLogs()` for daily log files.
- **Error Handling**: Returns HTTP `400` on validation errors (`must be different`, `Select at least one`), HTTP `404` when source/target agents are `"not found"`, and HTTP `500` on unexpected DB errors.

