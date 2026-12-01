---
tags: [memory, backend, services, maintenance, cron, database, analytics]
aliases: [DatabaseMaintenanceService, Database Maintenance Service]
updated: 2026-12-01
---

# ⚙️ Database Maintenance Service (`src/services/databaseMaintenance.ts`)

**Source Code**: [Hoshino-Backend/src/services/databaseMaintenance.ts](../../../Hoshino-Backend/src/services/databaseMaintenance.ts)

> [!NOTE]
> Autonomous background maintenance service that enforces message retention, daily log file cleanup, and self-hosted analytics event retention every 6 hours to keep PostgreSQL storage and disk footprint lean.

---

## 1. Architectural Scope & Lifecycle
- **Boot Sequence**: Started inside [[Hoshino-Backend/index|src/index.ts]] immediately after `socketManager.initDatabase()`.
- **Initial Execution**: Triggers an initial check 15 seconds after server start.
- **Interval Loop**: Executes every 6 hours (`6 * 60 * 60 * 1000` ms) via `start(intervalMs?)` / `stop()`.
- **Concurrency Guard**: Uses `isRunning` flag to prevent overlapping maintenance runs.

---

## 2. Execution Logic (`runMaintenance(): Promise<void>`)
Reads unified settings from [[Hoshino-Backend/repositories/database.repository|databaseRepository.getSettings()]] and runs 3 retention stages:
1. **Message Pruning**: If `autoPruneEnabled` is `true`, calls `databaseRepository.pruneMessages({ retentionDays, maxMessagesPerChat, purgeMediaOnly: false })` and logs deleted message / stripped media counts.
2. **Log File Cleanup**: If `autoCleanLogsEnabled` is `true`, invokes [[Hoshino-Backend/utils/logger|logger.flushLogs({ retentionDays: settings.logRetentionDays })]] to delete expired daily `.log` files.
3. **Analytics Event Pruning**: If `autoPruneAnalyticsEnabled` is `true`, calls [[Hoshino-Backend/services/analytics|analytics.pruneOldEvents(settings.analyticsRetentionDays)]] (default `30` days) to prune old rows from `public.analytics_events`.
