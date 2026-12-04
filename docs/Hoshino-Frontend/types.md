---
tags: [memory, frontend, types, interfaces]
aliases: [Frontend Types, types.ts]
updated: 2026-12-04
---

# `types.ts`

> **Source Code**: [types.ts](../../Hoshino-Frontend/src/types.ts) (652 lines)
> **Parent Index**: [[Hoshino-Frontend/README|Frontend Root MOC]]

## Role & Architectural Scope
Centralizes all TypeScript domain types and API response contracts shared across pages, modals, settings tabs, chat console components, Crashlytics, Database maintenance, and Hoshino Analytics.

## Exported Types & Interfaces

### Agent & Chat Domain (Lines 1–65)
- `AgentStatus`: `"connecting" | "connected" | "disconnected" | "qr_code" | "pairing_code"`
- `Agent`: `{ agentId, name, phoneNumber?, status, pairingCode?, qrCode?, createdAt?, updatedAt? }`
- `ApiResponse<T>`: `{ success: boolean; data?: T; message?: string }`
- `MessageType`: `"text" | "image" | "video" | "audio" | "sticker" | "document" | "location" | "contact" | "reaction" | "poll" | "event" | "other"`
- `ChatMessage`, `ChatSummary` (`isArchived?`, `isPinned?`, `pinnedAt?`, `muteUntil?`)
- `ComposerMessageType`, `SendMessagePayload`, `MessageActionPayload`, `ChatModifyPayload`
- `WSEvent`: `"message_new" | "message_update" | "chat_update" | "status_change" | "qr_update" | "qr_code" | "pairing_code"`

### Blue Archive Sensei & Agent Settings Domain (Lines 66–184)
- `SenseiProfileItem`, `SenseiStudentItem`, `SenseiBondItem`
- `ElephSummaryItem`, `ElephSummary`, `ClaimElephResult`
- `AgentGeneralSettings` (prefix, welcome/goodbye templates, `autoRead`, `typingIndicator`, anti-spam cooldown thresholds, `antiCallEnabled`, `antiCallAutoBlacklist`, `autoReadStatus`, `autoReactStatusEmoji`)
- `AgentBlueArchiveSettings` (gacha rates/costs, spark cost, daily rewards/tickets, duel config, multipliers)
- `GroupCommandItem`

### Database, Logs & Migration Domain (Lines 185–332)
- `DatabaseSettings`, `TableStat`, `LogFileInfo`, `LogStats`, `FlushLogsResult`, `DatabaseStats`, `DatabaseCleanResult`, `DatabaseVacuumResult`
- `MigrationConflictMode` (`"overwrite" | "merge"`), `MigrationTransferMode` (`"copy" | "move"`), `MigrationCategories`, `MigrationCategoryCounts`, `MigrationPreview`, `MigrateAgentRequest`, `MigrateAgentResult`

### Self-Hosted Crashlytics Domain (Lines 333–394)
- `CrashPlatform` (`"backend" | "frontend" | "http" | "socket" | "command"`), `CrashSeverity` (`"fatal" | "error" | "warning"`), `CrashStatus` (`"open" | "resolved" | "ignored"`)
- `CrashBreadcrumb`, `CrashIssue`, `CrashEvent`, `CrashIssueDetail`, `CrashlyticsSummary`

### Self-Hosted Hoshino Analytics Domain (Lines 395–652)
- `AnalyticsPlatform` (`"whatsapp" | "frontend" | "backend" | "http" | "external"`)
- `AnalyticsCategory` (`"whatsapp" | "command" | "game" | "web" | "http" | "system" | "custom"`)
- `AnalyticsRange` (`"24h" | "7d" | "30d" | "90d"`)
- `AnalyticsFilterParams`, `AnalyticsLiveEvent`, `AnalyticsOverview`, `AnalyticsRealtime`, `AnalyticsEventSummary`, `AnalyticsEventDetail`, `AnalyticsCommandStats`, `AnalyticsBlueArchiveStats`, `AnalyticsHttpStats`, `AnalyticsUsersRetention`, `AnalyticsAppRecord`

### Downloader Cookies Domain
- `CookieSummary`: `{ platform, fileName, sizeBytes, cookieCount, domains, updatedAt }`
- `CookieDetail`: `CookieSummary & { content }`
