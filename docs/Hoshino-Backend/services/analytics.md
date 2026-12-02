---
tags: [memory, backend, services, analytics, telemetry, postgres]
aliases: [AnalyticsService, Self-Hosted Analytics, Hoshino Analytics]
updated: 2026-12-01
---

# 📊 Analytics Service (`src/services/analytics.ts`)

**Source Code**: [Hoshino-Backend/src/services/analytics.ts](../../../Hoshino-Backend/src/services/analytics.ts)

> [!NOTE]
> Self-hosted, PostgreSQL-backed product and bot telemetry engine modeled after **Firebase Analytics (GA4)**. Features non-blocking batched ingestion, automatic user profile & property ledgers, 30-minute Realtime DebugView, DAU/WAU/MAU & 7-day Cohort Retention, Top Commands P95 latency, Blue Archive economy metrics, HTTP API latency, CSV/JSON export, and Measurement Protocol app/API key management.

---

## 📦 Exports & Interfaces

- **`AnalyticsPlatform`**: `"whatsapp" | "frontend" | "backend" | "http" | "external"`
- **`AnalyticsCategory`**: `"whatsapp" | "command" | "game" | "web" | "http" | "system" | "custom"`
- **`AnalyticsRange`**: `"24h" | "7d" | "30d" | "90d"`
- **`TrackEventInput`**: Event payload (`appId?`, `eventName`, `category?`, `platform?`, `agentId?`, `userId?`, `displayName?`, `sessionId?`, `chatJid?`, `durationMs?`, `value?`, `params?`, `deviceInfo?`, `userProperties?`, `occurredAt?`).
- **`AnalyticsQueryFilters`**: `{ range?, appId?, agentId?, platform?, category?, search?, limit? }`
- **`AnalyticsOverview`**, **`AnalyticsRealtime`**, **`AnalyticsEventSummary`**, **`AnalyticsEventDetail`**, **`AnalyticsCommandStats`**, **`AnalyticsBlueArchiveStats`**, **`AnalyticsHttpStats`**, **`AnalyticsUsersRetention`**, **`AnalyticsAppRecord`**, **`AnalyticsLiveEvent`**.
- **`analytics`**: Singleton instance of `AnalyticsService`.

---

## 🛠️ Comprehensive Function / Method List

### Ingestion & User Ledger
1. **`track(input: TrackEventInput): void`**
   - Sanitizes event name and JSON objects (bounded keys/string lengths), pushes to the 100-item in-memory `liveRingBuffer`, enqueues into `this.queue` (capped at `MAX_QUEUE_SIZE = 2000`), and schedules async flush (`FLUSH_INTERVAL_MS = 2000ms` or immediate at `FLUSH_BATCH_SIZE = 40`).
2. **`trackBatch(inputs: TrackEventInput[]): number`**
   - Ingests up to 200 events per call via `track()` and returns accepted count.
3. **`flush(): Promise<number>`**
   - Uses re-entrancy guard `this.isFlushing`. In a single PostgreSQL transaction (`sql.begin`), inserts up to 250 buffered events into `public.analytics_events` and performs deduplicated `ON CONFLICT DO UPDATE` upserts into `public.analytics_users` (merging `user_properties` JSONB and incrementing `total_events` / `total_sessions`). Silently drops failed batches when DB is unavailable to protect runtime stability.
4. **`setUserProperties(params): Promise<void>`**
   - Firebase `setUserProperty` equivalent; merges custom properties into `public.analytics_users.user_properties`.

### Query & Aggregation Methods (All auto-flush pending queue before reading)
5. **`getOverview(filters?): Promise<AnalyticsOverview>`**
   - Returns Realtime 30m active users, DAU/WAU/MAU, stickiness (`DAU/MAU %`), new vs returning users, total events, command execution count/success rate/avg latency, messages in/out, hourly (`24h`) or daily (`7d`/`30d`/`90d`) `timeSeries` via `generate_series`, and breakdowns by platform, category, and agent.
6. **`getRealtime(filters?): Promise<AnalyticsRealtime>`**
   - Computes last-30-minute active users, event volume, events/min, 30-bucket per-minute pulse chart, active platforms/agents, top 15 events in 30m, and latest 50 raw events (`liveFeed`) for DebugView.
7. **`getEventsBreakdown(filters?): Promise<AnalyticsEventSummary[]>`**
   - Ranked catalog of all events with count, unique users, events/user, avg duration, total value, and percentage share.
8. **`getEventDetail(eventName: string, filters?): Promise<AnalyticsEventDetail>`**
   - Uses `CROSS JOIN LATERAL jsonb_each_text(e.params)` to compute top parameter key/value distributions alongside the latest 25 raw occurrences.
9. **`getCommandAnalytics(filters?): Promise<AnalyticsCommandStats>`**
   - Top 50 WhatsApp commands leaderboard with executions, unique users, success/fail/timeout counts, success rate %, avg latency, **P95 latency** (`PERCENTILE_CONT(0.95)`), and AI-delegated count; plus anti-spam funnel (`triggered` → `executedSuccess` / `failedOrTimeout` / `cooldownBlocked` / `spamWarnings` / `autoBlacklisted`), WhatsApp message types, and Group vs Private DM split.
10. **`getBlueArchiveAnalytics(filters?): Promise<AnalyticsBlueArchiveStats>`**
    - Aggregates `category = 'game'` events (`ba_gacha_pull`, `ba_daily_claim`, `ba_raid_battle`, `ba_pvp_duel`, `ba_student_upgrade`, `ba_momotalk_bond`, `ba_spark_redeem`, `ba_eleph_claim`), Pyroxenes spent, and top 15 active Senseis.
11. **`getHttpAnalytics(filters?): Promise<AnalyticsHttpStats>`**
    - Aggregates `event_name = 'api_request'` by normalized `(method, route)`, returning request counts, 2xx/3xx/4xx/5xx status distribution, error rate, avg latency, and P95 latency.
12. **`getUsersAndRetention(filters?): Promise<AnalyticsUsersRetention>`**
    - Returns DAU/WAU/MAU, stickiness, new/returning counts, top 20 power users, top 15 WhatsApp groups (joined with `public.chats.name`), 7×24 Day-of-Week × Hour activity heatmap, and 7-day Cohort Retention (`D1`, `D3`, `D7`).
13. **`exportEvents(filters, format: "json" | "csv"): Promise<{ content, contentType, filename }>`**
    - Exports up to 10,000 filtered raw events in JSON or RFC-4180 CSV.

### Measurement Protocol Apps & Maintenance
14. **`listApps()` / `createApp()` / `updateAppStatus()` / `deleteApp()` / `resolveAppByApiKey()`**
    - Manages `public.analytics_apps` and generates `hsh_anl_<40-hex>` API keys. Protects the built-in `hoshino-internal` app from disabling or deletion.
15. **`pruneOldEvents(retentionDays: number): Promise<number>`** & **`clearEvents(scope, appId?)`**
    - Retention cleanup invoked automatically by [[Hoshino-Backend/services/databaseMaintenance|DatabaseMaintenanceService]] or manually via API.
16. **`emitTestEvents(): Promise<number>`**
    - Emits 4 realistic simulated events (`message_received`, `command_executed`, `ba_gacha_pull`, `page_view`) and flushes immediately for pipeline verification.

---

## 🔗 Cross-References
- **System Blueprint**: [[architecture/analytics|Self-Hosted Analytics Architecture & Verification]]
- **Routes**: [[Hoshino-Backend/routes/analytics|Analytics Routes]]
- **Instrumented Producers**: [[Hoshino-Backend/index|index.ts]], [[Hoshino-Backend/modules/baileys/handlers/README|Baileys Handlers MOC]], [[Hoshino-Backend/services/commandLoader|CommandLoader]], [[Hoshino-Backend/repositories/gacha.repository|gacha.repository]], [[Hoshino-Backend/repositories/momo.repository|momo.repository]]
- **Maintenance**: [[Hoshino-Backend/services/databaseMaintenance|DatabaseMaintenanceService]]
- **Frontend**: [[Hoshino-Frontend/components/analytics/README|Analytics Components]], [[Hoshino-Frontend/pages/AnalyticsPage|AnalyticsPage]], [[Hoshino-Frontend/services/analyticsTracker|analyticsTracker.ts]], [[Hoshino-Frontend/services/api|API Client]]
