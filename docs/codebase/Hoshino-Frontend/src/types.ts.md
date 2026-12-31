---
tags: [codebase-mirror, auto-generated, frontend-source]
updated: 2026-12-31
---

# `Hoshino-Frontend/src/types.ts`

**Source**: [types.ts](../../../../Hoshino-Frontend/src/types.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Frontend Source
- **Lines**: 806
- **Symbols**: 64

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
| `AgentGeneralSettings` | `interface` | [L203-L227](../../../../Hoshino-Frontend/src/types.ts#L203-L227) | `export interface AgentGeneralSettings {` |
| `AgentBlueArchiveSettings` | `interface` | [L229-L254](../../../../Hoshino-Frontend/src/types.ts#L229-L254) | `export interface AgentBlueArchiveSettings {` |
| `GroupCommandItem` | `interface` | [L256-L266](../../../../Hoshino-Frontend/src/types.ts#L256-L266) | `export interface GroupCommandItem {` |
| `DatabaseSettings` | `interface` | [L268-L280](../../../../Hoshino-Frontend/src/types.ts#L268-L280) | `export interface DatabaseSettings {` |
| `TableStat` | `interface` | [L282-L290](../../../../Hoshino-Frontend/src/types.ts#L282-L290) | `export interface TableStat {` |
| `LogFileInfo` | `interface` | [L292-L300](../../../../Hoshino-Frontend/src/types.ts#L292-L300) | `export interface LogFileInfo {` |
| `LogStats` | `interface` | [L302-L308](../../../../Hoshino-Frontend/src/types.ts#L302-L308) | `export interface LogStats {` |
| `FlushLogsResult` | `interface` | [L310-L315](../../../../Hoshino-Frontend/src/types.ts#L310-L315) | `export interface FlushLogsResult {` |
| `DatabaseStats` | `interface` | [L317-L328](../../../../Hoshino-Frontend/src/types.ts#L317-L328) | `export interface DatabaseStats {` |
| `DatabaseCleanResult` | `interface` | [L330-L335](../../../../Hoshino-Frontend/src/types.ts#L330-L335) | `export interface DatabaseCleanResult {` |
| `DatabaseVacuumResult` | `interface` | [L337-L341](../../../../Hoshino-Frontend/src/types.ts#L337-L341) | `export interface DatabaseVacuumResult {` |
| `MigrationConflictMode` | `type` | [L343-L350](../../../../Hoshino-Frontend/src/types.ts#L343-L350) | `export type MigrationConflictMode = "overwrite" \| "merge"` |
| `MigrationTransferMode` | `type` | [L344-L350](../../../../Hoshino-Frontend/src/types.ts#L344-L350) | `export type MigrationTransferMode = "copy" \| "move"` |
| `MigrationCategories` | `interface` | [L346-L350](../../../../Hoshino-Frontend/src/types.ts#L346-L350) | `export interface MigrationCategories {` |
| `MigrationCategoryCounts` | `interface` | [L352-L378](../../../../Hoshino-Frontend/src/types.ts#L352-L378) | `export interface MigrationCategoryCounts {` |
| `MigrationPreview` | `interface` | [L380-L393](../../../../Hoshino-Frontend/src/types.ts#L380-L393) | `export interface MigrationPreview {` |
| `MigrateAgentRequest` | `interface` | [L395-L402](../../../../Hoshino-Frontend/src/types.ts#L395-L402) | `export interface MigrateAgentRequest {` |
| `MigrateAgentResult` | `interface` | [L404-L413](../../../../Hoshino-Frontend/src/types.ts#L404-L413) | `export interface MigrateAgentResult {` |
| `CrashPlatform` | `type` | [L416-L425](../../../../Hoshino-Frontend/src/types.ts#L416-L425) | ── Self-Hosted Crashlytics Types ── |
| `CrashSeverity` | `type` | [L417-L425](../../../../Hoshino-Frontend/src/types.ts#L417-L425) | `export type CrashSeverity = "fatal" \| "error" \| "warning"` |
| `CrashStatus` | `type` | [L418-L425](../../../../Hoshino-Frontend/src/types.ts#L418-L425) | `export type CrashStatus = "open" \| "resolved" \| "ignored"` |
| `CrashBreadcrumb` | `interface` | [L420-L425](../../../../Hoshino-Frontend/src/types.ts#L420-L425) | `export interface CrashBreadcrumb {` |
| `CrashIssue` | `interface` | [L427-L443](../../../../Hoshino-Frontend/src/types.ts#L427-L443) | `export interface CrashIssue {` |
| `CrashEvent` | `interface` | [L445-L458](../../../../Hoshino-Frontend/src/types.ts#L445-L458) | `export interface CrashEvent {` |
| `CrashIssueDetail` | `interface` | [L460-L463](../../../../Hoshino-Frontend/src/types.ts#L460-L463) | `export interface CrashIssueDetail {` |
| `CrashlyticsSummary` | `interface` | [L465-L475](../../../../Hoshino-Frontend/src/types.ts#L465-L475) | `export interface CrashlyticsSummary {` |
| `AnalyticsPlatform` | `type` | [L478-L504](../../../../Hoshino-Frontend/src/types.ts#L478-L504) | ── Self-Hosted Analytics (Firebase Analytics Alternative) Types ── |
| `AnalyticsCategory` | `type` | [L485-L504](../../../../Hoshino-Frontend/src/types.ts#L485-L504) | `export type AnalyticsCategory =` |
| `AnalyticsRange` | `type` | [L494-L504](../../../../Hoshino-Frontend/src/types.ts#L494-L504) | `export type AnalyticsRange = "24h" \| "7d" \| "30d" \| "90d"` |
| `AnalyticsFilterParams` | `interface` | [L496-L504](../../../../Hoshino-Frontend/src/types.ts#L496-L504) | `export interface AnalyticsFilterParams {` |
| `AnalyticsLiveEvent` | `interface` | [L506-L521](../../../../Hoshino-Frontend/src/types.ts#L506-L521) | `export interface AnalyticsLiveEvent {` |
| `AnalyticsOverview` | `interface` | [L523-L554](../../../../Hoshino-Frontend/src/types.ts#L523-L554) | `export interface AnalyticsOverview {` |
| `AnalyticsRealtime` | `interface` | [L556-L570](../../../../Hoshino-Frontend/src/types.ts#L556-L570) | `export interface AnalyticsRealtime {` |
| `AnalyticsEventSummary` | `interface` | [L572-L583](../../../../Hoshino-Frontend/src/types.ts#L572-L583) | `export interface AnalyticsEventSummary {` |
| `AnalyticsEventDetail` | `interface` | [L585-L596](../../../../Hoshino-Frontend/src/types.ts#L585-L596) | `export interface AnalyticsEventDetail {` |
| `AnalyticsCommandStats` | `interface` | [L598-L631](../../../../Hoshino-Frontend/src/types.ts#L598-L631) | `export interface AnalyticsCommandStats {` |
| `AnalyticsBlueArchiveStats` | `interface` | [L633-L654](../../../../Hoshino-Frontend/src/types.ts#L633-L654) | `export interface AnalyticsBlueArchiveStats {` |
| `AnalyticsHttpStats` | `interface` | [L656-L678](../../../../Hoshino-Frontend/src/types.ts#L656-L678) | `export interface AnalyticsHttpStats {` |
| `AnalyticsUsersRetention` | `interface` | [L680-L720](../../../../Hoshino-Frontend/src/types.ts#L680-L720) | `export interface AnalyticsUsersRetention {` |
| `AnalyticsAppRecord` | `interface` | [L722-L732](../../../../Hoshino-Frontend/src/types.ts#L722-L732) | `export interface AnalyticsAppRecord {` |
| `CookieSummary` | `interface` | [L734-L741](../../../../Hoshino-Frontend/src/types.ts#L734-L741) | `export interface CookieSummary {` |
| `CookieDetail` | `interface` | [L743-L745](../../../../Hoshino-Frontend/src/types.ts#L743-L745) | `export interface CookieDetail extends CookieSummary {` |
| `LocalLlmHealth` | `interface` | [L747-L753](../../../../Hoshino-Frontend/src/types.ts#L747-L753) | `export interface LocalLlmHealth {` |
| `SystemVersionSnapshot` | `interface` | [L755-L766](../../../../Hoshino-Frontend/src/types.ts#L755-L766) | `export interface SystemVersionSnapshot {` |
| `ChatUnreadSummaryResult` | `interface` | [L768-L777](../../../../Hoshino-Frontend/src/types.ts#L768-L777) | `export interface ChatUnreadSummaryResult {` |
| `CrashTriageResult` | `interface` | [L779-L788](../../../../Hoshino-Frontend/src/types.ts#L779-L788) | `export interface CrashTriageResult {` |
| `HoshinoAndroidBridge` | `interface` | [L790-L796](../../../../Hoshino-Frontend/src/types.ts#L790-L796) | `export interface HoshinoAndroidBridge {` |
