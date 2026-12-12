---
tags: [codebase-mirror, auto-generated, frontend-source]
updated: 2026-12-12
---

# `Hoshino-Frontend/src/types.ts`

**Source**: [types.ts](../../../../Hoshino-Frontend/src/types.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Frontend Source
- **Lines**: 799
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
| `AgentGeneralSettings` | `interface` | [L203-L220](../../../../Hoshino-Frontend/src/types.ts#L203-L220) | `export interface AgentGeneralSettings {` |
| `AgentBlueArchiveSettings` | `interface` | [L222-L247](../../../../Hoshino-Frontend/src/types.ts#L222-L247) | `export interface AgentBlueArchiveSettings {` |
| `GroupCommandItem` | `interface` | [L249-L259](../../../../Hoshino-Frontend/src/types.ts#L249-L259) | `export interface GroupCommandItem {` |
| `DatabaseSettings` | `interface` | [L261-L273](../../../../Hoshino-Frontend/src/types.ts#L261-L273) | `export interface DatabaseSettings {` |
| `TableStat` | `interface` | [L275-L283](../../../../Hoshino-Frontend/src/types.ts#L275-L283) | `export interface TableStat {` |
| `LogFileInfo` | `interface` | [L285-L293](../../../../Hoshino-Frontend/src/types.ts#L285-L293) | `export interface LogFileInfo {` |
| `LogStats` | `interface` | [L295-L301](../../../../Hoshino-Frontend/src/types.ts#L295-L301) | `export interface LogStats {` |
| `FlushLogsResult` | `interface` | [L303-L308](../../../../Hoshino-Frontend/src/types.ts#L303-L308) | `export interface FlushLogsResult {` |
| `DatabaseStats` | `interface` | [L310-L321](../../../../Hoshino-Frontend/src/types.ts#L310-L321) | `export interface DatabaseStats {` |
| `DatabaseCleanResult` | `interface` | [L323-L328](../../../../Hoshino-Frontend/src/types.ts#L323-L328) | `export interface DatabaseCleanResult {` |
| `DatabaseVacuumResult` | `interface` | [L330-L334](../../../../Hoshino-Frontend/src/types.ts#L330-L334) | `export interface DatabaseVacuumResult {` |
| `MigrationConflictMode` | `type` | [L336-L343](../../../../Hoshino-Frontend/src/types.ts#L336-L343) | `export type MigrationConflictMode = "overwrite" \| "merge"` |
| `MigrationTransferMode` | `type` | [L337-L343](../../../../Hoshino-Frontend/src/types.ts#L337-L343) | `export type MigrationTransferMode = "copy" \| "move"` |
| `MigrationCategories` | `interface` | [L339-L343](../../../../Hoshino-Frontend/src/types.ts#L339-L343) | `export interface MigrationCategories {` |
| `MigrationCategoryCounts` | `interface` | [L345-L371](../../../../Hoshino-Frontend/src/types.ts#L345-L371) | `export interface MigrationCategoryCounts {` |
| `MigrationPreview` | `interface` | [L373-L386](../../../../Hoshino-Frontend/src/types.ts#L373-L386) | `export interface MigrationPreview {` |
| `MigrateAgentRequest` | `interface` | [L388-L395](../../../../Hoshino-Frontend/src/types.ts#L388-L395) | `export interface MigrateAgentRequest {` |
| `MigrateAgentResult` | `interface` | [L397-L406](../../../../Hoshino-Frontend/src/types.ts#L397-L406) | `export interface MigrateAgentResult {` |
| `CrashPlatform` | `type` | [L409-L418](../../../../Hoshino-Frontend/src/types.ts#L409-L418) | ── Self-Hosted Crashlytics Types ── |
| `CrashSeverity` | `type` | [L410-L418](../../../../Hoshino-Frontend/src/types.ts#L410-L418) | `export type CrashSeverity = "fatal" \| "error" \| "warning"` |
| `CrashStatus` | `type` | [L411-L418](../../../../Hoshino-Frontend/src/types.ts#L411-L418) | `export type CrashStatus = "open" \| "resolved" \| "ignored"` |
| `CrashBreadcrumb` | `interface` | [L413-L418](../../../../Hoshino-Frontend/src/types.ts#L413-L418) | `export interface CrashBreadcrumb {` |
| `CrashIssue` | `interface` | [L420-L436](../../../../Hoshino-Frontend/src/types.ts#L420-L436) | `export interface CrashIssue {` |
| `CrashEvent` | `interface` | [L438-L451](../../../../Hoshino-Frontend/src/types.ts#L438-L451) | `export interface CrashEvent {` |
| `CrashIssueDetail` | `interface` | [L453-L456](../../../../Hoshino-Frontend/src/types.ts#L453-L456) | `export interface CrashIssueDetail {` |
| `CrashlyticsSummary` | `interface` | [L458-L468](../../../../Hoshino-Frontend/src/types.ts#L458-L468) | `export interface CrashlyticsSummary {` |
| `AnalyticsPlatform` | `type` | [L471-L497](../../../../Hoshino-Frontend/src/types.ts#L471-L497) | ── Self-Hosted Analytics (Firebase Analytics Alternative) Types ── |
| `AnalyticsCategory` | `type` | [L478-L497](../../../../Hoshino-Frontend/src/types.ts#L478-L497) | `export type AnalyticsCategory =` |
| `AnalyticsRange` | `type` | [L487-L497](../../../../Hoshino-Frontend/src/types.ts#L487-L497) | `export type AnalyticsRange = "24h" \| "7d" \| "30d" \| "90d"` |
| `AnalyticsFilterParams` | `interface` | [L489-L497](../../../../Hoshino-Frontend/src/types.ts#L489-L497) | `export interface AnalyticsFilterParams {` |
| `AnalyticsLiveEvent` | `interface` | [L499-L514](../../../../Hoshino-Frontend/src/types.ts#L499-L514) | `export interface AnalyticsLiveEvent {` |
| `AnalyticsOverview` | `interface` | [L516-L547](../../../../Hoshino-Frontend/src/types.ts#L516-L547) | `export interface AnalyticsOverview {` |
| `AnalyticsRealtime` | `interface` | [L549-L563](../../../../Hoshino-Frontend/src/types.ts#L549-L563) | `export interface AnalyticsRealtime {` |
| `AnalyticsEventSummary` | `interface` | [L565-L576](../../../../Hoshino-Frontend/src/types.ts#L565-L576) | `export interface AnalyticsEventSummary {` |
| `AnalyticsEventDetail` | `interface` | [L578-L589](../../../../Hoshino-Frontend/src/types.ts#L578-L589) | `export interface AnalyticsEventDetail {` |
| `AnalyticsCommandStats` | `interface` | [L591-L624](../../../../Hoshino-Frontend/src/types.ts#L591-L624) | `export interface AnalyticsCommandStats {` |
| `AnalyticsBlueArchiveStats` | `interface` | [L626-L647](../../../../Hoshino-Frontend/src/types.ts#L626-L647) | `export interface AnalyticsBlueArchiveStats {` |
| `AnalyticsHttpStats` | `interface` | [L649-L671](../../../../Hoshino-Frontend/src/types.ts#L649-L671) | `export interface AnalyticsHttpStats {` |
| `AnalyticsUsersRetention` | `interface` | [L673-L713](../../../../Hoshino-Frontend/src/types.ts#L673-L713) | `export interface AnalyticsUsersRetention {` |
| `AnalyticsAppRecord` | `interface` | [L715-L725](../../../../Hoshino-Frontend/src/types.ts#L715-L725) | `export interface AnalyticsAppRecord {` |
| `CookieSummary` | `interface` | [L727-L734](../../../../Hoshino-Frontend/src/types.ts#L727-L734) | `export interface CookieSummary {` |
| `CookieDetail` | `interface` | [L736-L738](../../../../Hoshino-Frontend/src/types.ts#L736-L738) | `export interface CookieDetail extends CookieSummary {` |
| `LocalLlmHealth` | `interface` | [L740-L746](../../../../Hoshino-Frontend/src/types.ts#L740-L746) | `export interface LocalLlmHealth {` |
| `SystemVersionSnapshot` | `interface` | [L748-L759](../../../../Hoshino-Frontend/src/types.ts#L748-L759) | `export interface SystemVersionSnapshot {` |
| `ChatUnreadSummaryResult` | `interface` | [L761-L770](../../../../Hoshino-Frontend/src/types.ts#L761-L770) | `export interface ChatUnreadSummaryResult {` |
| `CrashTriageResult` | `interface` | [L772-L781](../../../../Hoshino-Frontend/src/types.ts#L772-L781) | `export interface CrashTriageResult {` |
| `HoshinoAndroidBridge` | `interface` | [L783-L789](../../../../Hoshino-Frontend/src/types.ts#L783-L789) | `export interface HoshinoAndroidBridge {` |
