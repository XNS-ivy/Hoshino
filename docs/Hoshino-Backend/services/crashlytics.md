---
tags: [memory, backend, services, crashlytics, telemetry, postgres]
aliases: [CrashlyticsService, Self-Hosted Crashlytics]
updated: 2026-12-01
---

# 🐞 Crashlytics Service (`src/services/crashlytics.ts`)

**Source Code**: [Hoshino-Backend/src/services/crashlytics.ts](../../../Hoshino-Backend/src/services/crashlytics.ts)

> [!NOTE]
> Self-hosted, PostgreSQL-backed crash aggregation and telemetry engine inspired by Firebase Crashlytics. Captures backend logger errors, Elysia HTTP errors, Baileys socket errors, command exceptions, and frontend React/window errors with deterministic SHA-256 issue grouping, runtime telemetry, and breadcrumb ring buffers.

---

## 📦 Exports & Interfaces

- **`CrashPlatform`**: `"backend" | "frontend" | "http" | "socket" | "command"`
- **`CrashSeverity`**: `"fatal" | "error" | "warning"`
- **`CrashStatus`**: `"open" | "resolved" | "ignored"`
- **`CrashBreadcrumb`**: `{ timestamp: string; level: string; source: string; message: string }`
- **`ReportCrashInput`**: Input payload for `reportCrash()` (`platform?`, `severity?`, `errorName?`, `message`, `stack?`, `source?`, `agentId?`, `metadata?`, `breadcrumbs?`).
- **`CrashIssueRecord`**: Grouped issue record mapped from `public.crash_issues` (`id`, `fingerprint`, `platform`, `severity`, `status`, `errorName`, `message`, `source`, `agentId`, `occurrenceCount`, `firstSeenAt`, `lastSeenAt`, `resolvedAt`, `sampleStack`, `sampleMetadata`).
- **`CrashEventRecord`**: Individual occurrence record mapped from `public.crash_events` (`id`, `issueId`, `stack`, `metadata`, `breadcrumbs`, `occurredAt`).
- **`CrashlyticsSummary`**: Aggregate dashboard KPIs (`totalIssues`, `openIssues`, `fatalOpenIssues`, `resolvedIssues`, `ignoredIssues`, `totalEvents24h`, `totalEvents7d`, `byPlatform`, `hourlyTrend`).
- **`crashlytics`**: Singleton instance of `CrashlyticsService`.

---

## 🛠️ Comprehensive Function / Method List

### 1. `addBreadcrumb(crumb: CrashBreadcrumb): void`
- **Internal Logic**: Appends a backend runtime breadcrumb (truncating messages to 300 chars) to an in-memory ring buffer bounded at `MAX_BREADCRUMBS = 25`.
- **Cross-Reference**: Hooked by [[Hoshino-Backend/index|src/index.ts]] via `logger.setBreadcrumbHook()`.

### 2. `getRecentBreadcrumbs(): CrashBreadcrumb[]`
- **Internal Logic**: Returns a shallow copy of the current 25-item breadcrumb ring buffer.

### 3. `reportCrash(input: ReportCrashInput): Promise<{ issueId: number; eventId: number; fingerprint: string } | null>`
- **Internal Logic**:
  1. Uses a re-entrancy guard (`this.isReporting`) to prevent recursive crash loops if PostgreSQL is unreachable, and runs one-time `migrateLegacyLoggedErrors()` to upgrade legacy `"LoggedError"` / `"Error"` issue titles into semantic names (`inferSemanticErrorName`).
  2. Ensures DB tables exist via [[Hoshino-Backend/repositories/agent.repository|agentRepository.initDatabase()]].
  3. Redacts sensitive secrets via `redactSensitiveText()`, strips internal logger stack frames via `cleanLoggerStackFrames()`, and resolves generic `"LoggedError"` / `"Error"` names into semantic titles before fingerprinting.
  4. Computes deterministic SHA-256 `fingerprint` from normalized `(platform, source, errorName, normalizedMessage, topStackFrame)` — stripping UUIDs, JIDs, timestamps, and numbers so recurring crashes group into a single issue.
  5. Enriches non-frontend crashes with live Bun runtime telemetry (`Bun.version`, OS/arch, RSS/Heap MB, process uptime) and recent breadcrumbs.
  6. Upserts into `public.crash_issues`: increments `occurrence_count`, updates `error_name`, upgrades severity if `fatal`, and **auto-reopens** previously `resolved` issues on regression (`resolved_at = NULL`).
  7. Inserts occurrence into `public.crash_events` and prunes older occurrences beyond `MAX_EVENTS_PER_ISSUE = 50` per issue to keep storage lean.
- **Error Handling**: Silently catches errors and returns `null` so telemetry failures never destabilize the server.

### 4. `getSummary(): Promise<CrashlyticsSummary>`
- **Internal Logic**: Runs 5 parallel SQL queries on `public.crash_issues` and `public.crash_events` for status/severity KPIs, 24h/7d event volumes, open issues by platform, and a 24-bucket hourly trend via PostgreSQL `generate_series`.

### 5. `listIssues(filters: { status?; platform?; severity?; search?; limit? }): Promise<CrashIssueRecord[]>`
- **Internal Logic**: Queries `public.crash_issues` with optional parameterized filters (`ILIKE` search across `error_name`, `message`, `source`, `agent_id`), ordering open `fatal` issues first, then by `last_seen_at DESC` (max limit 200).

### 6. `getIssueDetail(issueId: number, eventLimit = 20): Promise<{ issue: CrashIssueRecord; events: CrashEventRecord[] } | null>`
- **Internal Logic**: Loads the parent `public.crash_issues` row and its most recent `eventLimit` rows from `public.crash_events`.

### 7. `updateIssueStatus(issueId: number, status: CrashStatus): Promise<CrashIssueRecord | null>`
- **Internal Logic**: Updates `status` (`open` / `resolved` / `ignored`) and sets/clears `resolved_at`.

### 8. `deleteIssue(issueId: number): Promise<boolean>`
- **Internal Logic**: Deletes a single `public.crash_issues` row (cascading to `public.crash_events`).

### 9. `clearIssues(scope: "resolved" | "all"): Promise<number>`
- **Internal Logic**: Purges either all `resolved` issues or the entire `public.crash_issues` table, returning deleted row count.

---

## 🔗 Cross-References
- **Routes**: [[Hoshino-Backend/routes/crashlytics|Crashlytics Routes]]
- **Hooks**: [[Hoshino-Backend/index|src/index.ts]], [[Hoshino-Backend/utils/logger|Logger (`logger.ts`)]]
- **Frontend**: [[Hoshino-Frontend/components/modals/CrashlyticsModal|CrashlyticsModal]], [[Hoshino-Frontend/components/CrashErrorBoundary|CrashErrorBoundary]], [[Hoshino-Frontend/services/crashReporter|crashReporter.ts]], [[Hoshino-Frontend/services/api|API Client]]
