---
tags: [codebase-mirror, auto-generated, frontend-source]
updated: 2026-12-08
---

# `Hoshino-Frontend/src/types.ts`

**Source**: [types.ts](../../../../Hoshino-Frontend/src/types.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Frontend Source
- **Lines**: 740
- **Symbols**: 59

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `AgentStatus` | `type` | [L1-L17](../../../../Hoshino-Frontend/src/types.ts#L1-L17) | `export type AgentStatus =` |
| `Agent` | `interface` | [L8-L17](../../../../Hoshino-Frontend/src/types.ts#L8-L17) | `export interface Agent {` |
| `ApiResponse` | `interface` | [L19-L23](../../../../Hoshino-Frontend/src/types.ts#L19-L23) | `export interface ApiResponse<T> {` |
| `MessageType` | `type` | [L25-L50](../../../../Hoshino-Frontend/src/types.ts#L25-L50) | `export type MessageType =` |
| `ChatMessage` | `interface` | [L39-L50](../../../../Hoshino-Frontend/src/types.ts#L39-L50) | `export interface ChatMessage {` |
| `ChatSummary` | `interface` | [L52-L64](../../../../Hoshino-Frontend/src/types.ts#L52-L64) | `export interface ChatSummary {` |
| `ComposerMessageType` | `type` | [L66-L106](../../../../Hoshino-Frontend/src/types.ts#L66-L106) | `export type ComposerMessageType =` |
| `SendMessagePayload` | `interface` | [L77-L106](../../../../Hoshino-Frontend/src/types.ts#L77-L106) | `export interface SendMessagePayload {` |
| `MessageActionPayload` | `interface` | [L108-L114](../../../../Hoshino-Frontend/src/types.ts#L108-L114) | `export interface MessageActionPayload {` |
| `ChatModifyPayload` | `interface` | [L116-L121](../../../../Hoshino-Frontend/src/types.ts#L116-L121) | `export interface ChatModifyPayload {` |
| `WSEvent` | `interface` | [L123-L134](../../../../Hoshino-Frontend/src/types.ts#L123-L134) | `export interface WSEvent {` |
| `SenseiProfileItem` | `interface` | [L136-L149](../../../../Hoshino-Frontend/src/types.ts#L136-L149) | `export interface SenseiProfileItem {` |
| `SenseiStudentItem` | `interface` | [L151-L159](../../../../Hoshino-Frontend/src/types.ts#L151-L159) | `export interface SenseiStudentItem {` |
| `SenseiBondItem` | `interface` | [L161-L170](../../../../Hoshino-Frontend/src/types.ts#L161-L170) | `export interface SenseiBondItem {` |
| `ElephSummaryItem` | `interface` | [L172-L180](../../../../Hoshino-Frontend/src/types.ts#L172-L180) | `export interface ElephSummaryItem {` |
| `ElephSummary` | `interface` | [L182-L192](../../../../Hoshino-Frontend/src/types.ts#L182-L192) | `export interface ElephSummary {` |
| `ClaimElephResult` | `interface` | [L194-L200](../../../../Hoshino-Frontend/src/types.ts#L194-L200) | `export interface ClaimElephResult {` |
| `AgentGeneralSettings` | `interface` | [L203-L218](../../../../Hoshino-Frontend/src/types.ts#L203-L218) | `export interface AgentGeneralSettings {` |
| `AgentBlueArchiveSettings` | `interface` | [L220-L245](../../../../Hoshino-Frontend/src/types.ts#L220-L245) | `export interface AgentBlueArchiveSettings {` |
| `GroupCommandItem` | `interface` | [L247-L257](../../../../Hoshino-Frontend/src/types.ts#L247-L257) | `export interface GroupCommandItem {` |
| `DatabaseSettings` | `interface` | [L259-L271](../../../../Hoshino-Frontend/src/types.ts#L259-L271) | `export interface DatabaseSettings {` |
| `TableStat` | `interface` | [L273-L281](../../../../Hoshino-Frontend/src/types.ts#L273-L281) | `export interface TableStat {` |
| `LogFileInfo` | `interface` | [L283-L291](../../../../Hoshino-Frontend/src/types.ts#L283-L291) | `export interface LogFileInfo {` |
| `LogStats` | `interface` | [L293-L299](../../../../Hoshino-Frontend/src/types.ts#L293-L299) | `export interface LogStats {` |
| `FlushLogsResult` | `interface` | [L301-L306](../../../../Hoshino-Frontend/src/types.ts#L301-L306) | `export interface FlushLogsResult {` |
| `DatabaseStats` | `interface` | [L308-L319](../../../../Hoshino-Frontend/src/types.ts#L308-L319) | `export interface DatabaseStats {` |
| `DatabaseCleanResult` | `interface` | [L321-L326](../../../../Hoshino-Frontend/src/types.ts#L321-L326) | `export interface DatabaseCleanResult {` |
| `DatabaseVacuumResult` | `interface` | [L328-L332](../../../../Hoshino-Frontend/src/types.ts#L328-L332) | `export interface DatabaseVacuumResult {` |
| `MigrationConflictMode` | `type` | [L334-L341](../../../../Hoshino-Frontend/src/types.ts#L334-L341) | `export type MigrationConflictMode = "overwrite" \| "merge"` |
| `MigrationTransferMode` | `type` | [L335-L341](../../../../Hoshino-Frontend/src/types.ts#L335-L341) | `export type MigrationTransferMode = "copy" \| "move"` |
| `MigrationCategories` | `interface` | [L337-L341](../../../../Hoshino-Frontend/src/types.ts#L337-L341) | `export interface MigrationCategories {` |
| `MigrationCategoryCounts` | `interface` | [L343-L369](../../../../Hoshino-Frontend/src/types.ts#L343-L369) | `export interface MigrationCategoryCounts {` |
| `MigrationPreview` | `interface` | [L371-L384](../../../../Hoshino-Frontend/src/types.ts#L371-L384) | `export interface MigrationPreview {` |
| `MigrateAgentRequest` | `interface` | [L386-L393](../../../../Hoshino-Frontend/src/types.ts#L386-L393) | `export interface MigrateAgentRequest {` |
| `MigrateAgentResult` | `interface` | [L395-L404](../../../../Hoshino-Frontend/src/types.ts#L395-L404) | `export interface MigrateAgentResult {` |
| `CrashPlatform` | `type` | [L407-L416](../../../../Hoshino-Frontend/src/types.ts#L407-L416) | ── Self-Hosted Crashlytics Types ── |
| `CrashSeverity` | `type` | [L408-L416](../../../../Hoshino-Frontend/src/types.ts#L408-L416) | `export type CrashSeverity = "fatal" \| "error" \| "warning"` |
| `CrashStatus` | `type` | [L409-L416](../../../../Hoshino-Frontend/src/types.ts#L409-L416) | `export type CrashStatus = "open" \| "resolved" \| "ignored"` |
| `CrashBreadcrumb` | `interface` | [L411-L416](../../../../Hoshino-Frontend/src/types.ts#L411-L416) | `export interface CrashBreadcrumb {` |
| `CrashIssue` | `interface` | [L418-L434](../../../../Hoshino-Frontend/src/types.ts#L418-L434) | `export interface CrashIssue {` |
| `CrashEvent` | `interface` | [L436-L449](../../../../Hoshino-Frontend/src/types.ts#L436-L449) | `export interface CrashEvent {` |
| `CrashIssueDetail` | `interface` | [L451-L454](../../../../Hoshino-Frontend/src/types.ts#L451-L454) | `export interface CrashIssueDetail {` |
| `CrashlyticsSummary` | `interface` | [L456-L466](../../../../Hoshino-Frontend/src/types.ts#L456-L466) | `export interface CrashlyticsSummary {` |
| `AnalyticsPlatform` | `type` | [L469-L495](../../../../Hoshino-Frontend/src/types.ts#L469-L495) | ── Self-Hosted Analytics (Firebase Analytics Alternative) Types ── |
| `AnalyticsCategory` | `type` | [L476-L495](../../../../Hoshino-Frontend/src/types.ts#L476-L495) | `export type AnalyticsCategory =` |
| `AnalyticsRange` | `type` | [L485-L495](../../../../Hoshino-Frontend/src/types.ts#L485-L495) | `export type AnalyticsRange = "24h" \| "7d" \| "30d" \| "90d"` |
| `AnalyticsFilterParams` | `interface` | [L487-L495](../../../../Hoshino-Frontend/src/types.ts#L487-L495) | `export interface AnalyticsFilterParams {` |
| `AnalyticsLiveEvent` | `interface` | [L497-L512](../../../../Hoshino-Frontend/src/types.ts#L497-L512) | `export interface AnalyticsLiveEvent {` |
| `AnalyticsOverview` | `interface` | [L514-L545](../../../../Hoshino-Frontend/src/types.ts#L514-L545) | `export interface AnalyticsOverview {` |
| `AnalyticsRealtime` | `interface` | [L547-L561](../../../../Hoshino-Frontend/src/types.ts#L547-L561) | `export interface AnalyticsRealtime {` |
| `AnalyticsEventSummary` | `interface` | [L563-L574](../../../../Hoshino-Frontend/src/types.ts#L563-L574) | `export interface AnalyticsEventSummary {` |
| `AnalyticsEventDetail` | `interface` | [L576-L587](../../../../Hoshino-Frontend/src/types.ts#L576-L587) | `export interface AnalyticsEventDetail {` |
| `AnalyticsCommandStats` | `interface` | [L589-L622](../../../../Hoshino-Frontend/src/types.ts#L589-L622) | `export interface AnalyticsCommandStats {` |
| `AnalyticsBlueArchiveStats` | `interface` | [L624-L645](../../../../Hoshino-Frontend/src/types.ts#L624-L645) | `export interface AnalyticsBlueArchiveStats {` |
| `AnalyticsHttpStats` | `interface` | [L647-L669](../../../../Hoshino-Frontend/src/types.ts#L647-L669) | `export interface AnalyticsHttpStats {` |
| `AnalyticsUsersRetention` | `interface` | [L671-L711](../../../../Hoshino-Frontend/src/types.ts#L671-L711) | `export interface AnalyticsUsersRetention {` |
| `AnalyticsAppRecord` | `interface` | [L713-L723](../../../../Hoshino-Frontend/src/types.ts#L713-L723) | `export interface AnalyticsAppRecord {` |
| `CookieSummary` | `interface` | [L725-L732](../../../../Hoshino-Frontend/src/types.ts#L725-L732) | `export interface CookieSummary {` |
| `CookieDetail` | `interface` | [L734-L736](../../../../Hoshino-Frontend/src/types.ts#L734-L736) | `export interface CookieDetail extends CookieSummary {` |
