---
tags: [memory, frontend, services, api, fetch, client]
aliases: [Frontend API, API Client]
updated: 2026-12-11
---

# `api.ts`

> **Source Code**: [api.ts](../../../Hoshino-Frontend/src/services/api.ts) (504 lines)
> **Directory MOC**: [[Hoshino-Frontend/services/README|Services MOC]]

## Role & Architectural Scope
Typed Fetch API wrapper targeting the Hoshino Backend HTTP server (default port `3040`) for agent lifecycle management, PostgreSQL database maintenance, log flushing, cross-agent migration, self-hosted Crashlytics, and self-hosted Hoshino Analytics.

## Exports & Interfaces

### Base Configuration
- `resolveBackendHttpOrigin(): string` — Uses `:3040` opposite Vite `:3041`, same `window.location.origin` when served directly from Backend (e.g. Android `127.0.0.1:<port>`), or `window.HoshinoAndroid?.getBackendBaseUrl()` bridge override.
- `export const API_BASE_URL: string` — Cached HTTP base URL from `resolveBackendHttpOrigin()`.
- `export function resolveBackendWsUrl(path: string): string` — Converts resolved HTTP(S) origin into `ws://` / `wss://` WebSocket endpoint dynamically.

### Agent Lifecycle Functions
- `fetchAgents(): Promise<Agent[]>` (`GET /api/agents`)
- `createAgent(name: string, phoneNumber?: string): Promise<Agent>` (`POST /api/agents`)
- `reconnectAgent(agentId: string, phoneNumber?: string): Promise<void>` (`POST /api/agents/:id/reconnect`)
- `deleteAgent(agentId: string): Promise<void>` (`DELETE /api/agents/:id`)

### Database, Logs & Cross-Agent Migration Functions
- `fetchDatabaseStats(): Promise<DatabaseStats>` (`GET /api/database/stats`)
- `fetchDatabaseSettings(): Promise<DatabaseSettings>` (`GET /api/database/settings`)
- `updateDatabaseSettings(settings: Partial<DatabaseSettings>): Promise<DatabaseSettings>` (`PUT /api/database/settings`)
- `cleanDatabaseMessages(options: { retentionDays?: number; maxMessagesPerChat?: number; purgeMediaOnly?: boolean }): Promise<DatabaseCleanResult>` (`POST /api/database/clean`)
- `runDatabaseVacuum(table?: string): Promise<DatabaseVacuumResult>` (`POST /api/database/vacuum`)
- `fetchLogStats(): Promise<LogStats>` (`GET /api/database/logs`)
- `flushLogs(options: { retentionDays?: number; flushAll?: boolean }): Promise<FlushLogsResult>` (`POST /api/database/logs/flush`)
- `fetchMigrationPreview(sourceAgentId: string, targetAgentId: string): Promise<MigrationPreview>` (`GET /api/database/migrate/preview`)
- `migrateAgentDatabase(payload: MigrateAgentRequest): Promise<MigrateAgentResult>` (`POST /api/database/migrate`)

### Self-Hosted Crashlytics Functions
- `fetchCrashlyticsSummary(): Promise<CrashlyticsSummary>` (`GET /api/crashlytics/summary`)
- `fetchCrashIssues(filters?: { status?: CrashStatus | "all"; platform?: CrashPlatform | "all"; severity?: CrashSeverity | "all"; search?: string; limit?: number }): Promise<CrashIssue[]>` (`GET /api/crashlytics/issues`)
- `fetchCrashIssueDetail(issueId: number): Promise<CrashIssueDetail>` (`GET /api/crashlytics/issues/:id`)
- `updateCrashIssueStatus(issueId: number, status: CrashStatus): Promise<CrashIssue>` (`PATCH /api/crashlytics/issues/:id/status`)
- `deleteCrashIssue(issueId: number): Promise<void>` (`DELETE /api/crashlytics/issues/:id`)
- `clearCrashIssues(scope: "resolved" | "all"): Promise<{ deletedCount: number }>` (`POST /api/crashlytics/clear`)
- `triggerTestCrash(): Promise<void>` (`POST /api/crashlytics/test`)

### Self-Hosted Hoshino Analytics Functions
- Internal helper `buildAnalyticsQuery(filters?: AnalyticsFilterParams): string`
- `fetchAnalyticsOverview(filters?): Promise<AnalyticsOverview>` (`GET /api/analytics/overview`)
- `fetchAnalyticsRealtime(filters?): Promise<AnalyticsRealtime>` (`GET /api/analytics/realtime`)
- `fetchAnalyticsEvents(filters?): Promise<AnalyticsEventSummary[]>` (`GET /api/analytics/events`)
- `fetchAnalyticsEventDetail(eventName: string, filters?): Promise<AnalyticsEventDetail>` (`GET /api/analytics/events/:eventName`)
- `fetchAnalyticsCommands(filters?): Promise<AnalyticsCommandStats>` (`GET /api/analytics/commands`)
- `fetchAnalyticsBlueArchive(filters?): Promise<AnalyticsBlueArchiveStats>` (`GET /api/analytics/bluearchive`)
- `fetchAnalyticsUsers(filters?): Promise<AnalyticsUsersRetention>` (`GET /api/analytics/users`)
- `fetchAnalyticsHttp(filters?): Promise<AnalyticsHttpStats>` (`GET /api/analytics/http`)
- `fetchAnalyticsApps(): Promise<AnalyticsAppRecord[]>` (`GET /api/analytics/apps`)
- `createAnalyticsApp(name: string, platform = "external"): Promise<AnalyticsAppRecord>` (`POST /api/analytics/apps`)
- `toggleAnalyticsApp(appId: string, isActive: boolean): Promise<AnalyticsAppRecord>` (`PATCH /api/analytics/apps/:appId`)
- `deleteAnalyticsApp(appId: string): Promise<void>` (`DELETE /api/analytics/apps/:appId`)
- `sendCustomAnalyticsEvent(payload): Promise<{ appId: string; accepted: number }>` (`POST /api/analytics/collect`)
- `triggerTestAnalytics(): Promise<{ emitted: number }>` (`POST /api/analytics/test`)
- `clearAnalyticsEvents(scope: "older_than_30d" | "all" | "app", appId?: string): Promise<{ deletedEvents: number; deletedUsers: number }>` (`POST /api/analytics/clear`)
- `getAnalyticsExportUrl(format: "json" | "csv", filters?): string` (`/api/analytics/export`)

### Live Chat Console & WhatsApp Action Functions
- `fetchAgentChats(agentId: string): Promise<ChatSummary[]>` (`GET /api/agents/:id/chats`)
- `fetchChatMessages(agentId: string, jid: string): Promise<ChatMessage[]>` (`GET /api/agents/:id/chats/:jid/messages`)
- `sendAgentMessage(agentId: string, payload: SendMessagePayload): Promise<{ messageId?: string }>` (`POST /api/agents/:id/messages`)
- `performMessageAction(agentId: string, msgId: string, payload: MessageActionPayload): Promise<ChatMessage>` (`POST /api/agents/:id/messages/:msgId/action`)
- `modifyAgentChat(agentId: string, jid: string, payload: ChatModifyPayload): Promise<ChatSummary>` (`PATCH /api/agents/:id/chats/:jid`)
- `getMessageMediaUrl(agentId: string, msgId: string, jid?: string): string` (`/api/agents/:id/messages/:msgId/media?jid=...`)

### Downloader Cookies CRUD Functions
- `fetchCookies(): Promise<CookieSummary[]>` (`GET /api/cookies`)
- `fetchCookieDetail(platform: string): Promise<CookieDetail>` (`GET /api/cookies/:platform`)
- `createCookieFile(payload: { platform: string; content: string; overwrite?: boolean }): Promise<CookieDetail>` (`POST /api/cookies`)
- `updateCookieFile(platform: string, payload: { content: string; newPlatform?: string }): Promise<CookieDetail>` (`PUT /api/cookies/:platform`)
- `deleteCookieFile(platform: string): Promise<{ platform: string; fileName: string }>` (`DELETE /api/cookies/:platform`)

### On-Device Local AI & System Functions
- `fetchSystemVersion(): Promise<SystemVersionSnapshot>` (`GET /api/system/version`)
- `summarizeAgentChat(agentId: string, jid: string, limit?: number): Promise<ChatUnreadSummaryResult>` (`POST /api/agents/:id/chats/:jid/summarize`)
- `triageCrashIssue(issueId: number): Promise<CrashTriageResult>` (`POST /api/crashlytics/issues/:id/triage`)

## Error Handling
- Validates both HTTP `res.ok` status and backend JSON `{ success, data, message }` envelopes, throwing descriptive `Error` instances consumed by page/modal notifications.
