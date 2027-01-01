---
tags: [codebase-mirror, auto-generated, frontend-source]
updated: 2027-01-01
---

# `Hoshino-Frontend/src/types.ts`

**Source**: [types.ts](../../../../Hoshino-Frontend/src/types.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Frontend Source
- **Lines**: 935
- **Symbols**: 75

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
| `AgentBlueArchiveSettings` | `interface` | [L229-L255](../../../../Hoshino-Frontend/src/types.ts#L229-L255) | `export interface AgentBlueArchiveSettings {` |
| `GroupCommandItem` | `interface` | [L257-L267](../../../../Hoshino-Frontend/src/types.ts#L257-L267) | `export interface GroupCommandItem {` |
| `DatabaseSettings` | `interface` | [L269-L281](../../../../Hoshino-Frontend/src/types.ts#L269-L281) | `export interface DatabaseSettings {` |
| `TableStat` | `interface` | [L283-L291](../../../../Hoshino-Frontend/src/types.ts#L283-L291) | `export interface TableStat {` |
| `LogFileInfo` | `interface` | [L293-L301](../../../../Hoshino-Frontend/src/types.ts#L293-L301) | `export interface LogFileInfo {` |
| `LogStats` | `interface` | [L303-L309](../../../../Hoshino-Frontend/src/types.ts#L303-L309) | `export interface LogStats {` |
| `FlushLogsResult` | `interface` | [L311-L316](../../../../Hoshino-Frontend/src/types.ts#L311-L316) | `export interface FlushLogsResult {` |
| `DatabaseStats` | `interface` | [L318-L329](../../../../Hoshino-Frontend/src/types.ts#L318-L329) | `export interface DatabaseStats {` |
| `DatabaseCleanResult` | `interface` | [L331-L336](../../../../Hoshino-Frontend/src/types.ts#L331-L336) | `export interface DatabaseCleanResult {` |
| `DatabaseVacuumResult` | `interface` | [L338-L342](../../../../Hoshino-Frontend/src/types.ts#L338-L342) | `export interface DatabaseVacuumResult {` |
| `MigrationConflictMode` | `type` | [L344-L351](../../../../Hoshino-Frontend/src/types.ts#L344-L351) | `export type MigrationConflictMode = "overwrite" \| "merge"` |
| `MigrationTransferMode` | `type` | [L345-L351](../../../../Hoshino-Frontend/src/types.ts#L345-L351) | `export type MigrationTransferMode = "copy" \| "move"` |
| `MigrationCategories` | `interface` | [L347-L351](../../../../Hoshino-Frontend/src/types.ts#L347-L351) | `export interface MigrationCategories {` |
| `MigrationCategoryCounts` | `interface` | [L353-L379](../../../../Hoshino-Frontend/src/types.ts#L353-L379) | `export interface MigrationCategoryCounts {` |
| `MigrationPreview` | `interface` | [L381-L394](../../../../Hoshino-Frontend/src/types.ts#L381-L394) | `export interface MigrationPreview {` |
| `MigrateAgentRequest` | `interface` | [L396-L403](../../../../Hoshino-Frontend/src/types.ts#L396-L403) | `export interface MigrateAgentRequest {` |
| `MigrateAgentResult` | `interface` | [L405-L414](../../../../Hoshino-Frontend/src/types.ts#L405-L414) | `export interface MigrateAgentResult {` |
| `CrashPlatform` | `type` | [L417-L426](../../../../Hoshino-Frontend/src/types.ts#L417-L426) | ── Self-Hosted Crashlytics Types ── |
| `CrashSeverity` | `type` | [L418-L426](../../../../Hoshino-Frontend/src/types.ts#L418-L426) | `export type CrashSeverity = "fatal" \| "error" \| "warning"` |
| `CrashStatus` | `type` | [L419-L426](../../../../Hoshino-Frontend/src/types.ts#L419-L426) | `export type CrashStatus = "open" \| "resolved" \| "ignored"` |
| `CrashBreadcrumb` | `interface` | [L421-L426](../../../../Hoshino-Frontend/src/types.ts#L421-L426) | `export interface CrashBreadcrumb {` |
| `CrashIssue` | `interface` | [L428-L444](../../../../Hoshino-Frontend/src/types.ts#L428-L444) | `export interface CrashIssue {` |
| `CrashEvent` | `interface` | [L446-L459](../../../../Hoshino-Frontend/src/types.ts#L446-L459) | `export interface CrashEvent {` |
| `CrashIssueDetail` | `interface` | [L461-L464](../../../../Hoshino-Frontend/src/types.ts#L461-L464) | `export interface CrashIssueDetail {` |
| `CrashlyticsSummary` | `interface` | [L466-L476](../../../../Hoshino-Frontend/src/types.ts#L466-L476) | `export interface CrashlyticsSummary {` |
| `AnalyticsPlatform` | `type` | [L479-L505](../../../../Hoshino-Frontend/src/types.ts#L479-L505) | ── Self-Hosted Analytics (Firebase Analytics Alternative) Types ── |
| `AnalyticsCategory` | `type` | [L486-L505](../../../../Hoshino-Frontend/src/types.ts#L486-L505) | `export type AnalyticsCategory =` |
| `AnalyticsRange` | `type` | [L495-L505](../../../../Hoshino-Frontend/src/types.ts#L495-L505) | `export type AnalyticsRange = "24h" \| "7d" \| "30d" \| "90d"` |
| `AnalyticsFilterParams` | `interface` | [L497-L505](../../../../Hoshino-Frontend/src/types.ts#L497-L505) | `export interface AnalyticsFilterParams {` |
| `AnalyticsLiveEvent` | `interface` | [L507-L522](../../../../Hoshino-Frontend/src/types.ts#L507-L522) | `export interface AnalyticsLiveEvent {` |
| `AnalyticsOverview` | `interface` | [L524-L555](../../../../Hoshino-Frontend/src/types.ts#L524-L555) | `export interface AnalyticsOverview {` |
| `AnalyticsRealtime` | `interface` | [L557-L571](../../../../Hoshino-Frontend/src/types.ts#L557-L571) | `export interface AnalyticsRealtime {` |
| `AnalyticsEventSummary` | `interface` | [L573-L584](../../../../Hoshino-Frontend/src/types.ts#L573-L584) | `export interface AnalyticsEventSummary {` |
| `AnalyticsEventDetail` | `interface` | [L586-L597](../../../../Hoshino-Frontend/src/types.ts#L586-L597) | `export interface AnalyticsEventDetail {` |
| `AnalyticsCommandStats` | `interface` | [L599-L632](../../../../Hoshino-Frontend/src/types.ts#L599-L632) | `export interface AnalyticsCommandStats {` |
| `AnalyticsBlueArchiveStats` | `interface` | [L634-L655](../../../../Hoshino-Frontend/src/types.ts#L634-L655) | `export interface AnalyticsBlueArchiveStats {` |
| `AnalyticsHttpStats` | `interface` | [L657-L679](../../../../Hoshino-Frontend/src/types.ts#L657-L679) | `export interface AnalyticsHttpStats {` |
| `AnalyticsUsersRetention` | `interface` | [L681-L721](../../../../Hoshino-Frontend/src/types.ts#L681-L721) | `export interface AnalyticsUsersRetention {` |
| `AnalyticsAppRecord` | `interface` | [L723-L733](../../../../Hoshino-Frontend/src/types.ts#L723-L733) | `export interface AnalyticsAppRecord {` |
| `CookieSummary` | `interface` | [L735-L742](../../../../Hoshino-Frontend/src/types.ts#L735-L742) | `export interface CookieSummary {` |
| `CookieDetail` | `interface` | [L744-L746](../../../../Hoshino-Frontend/src/types.ts#L744-L746) | `export interface CookieDetail extends CookieSummary {` |
| `LocalLlmHealth` | `interface` | [L748-L754](../../../../Hoshino-Frontend/src/types.ts#L748-L754) | `export interface LocalLlmHealth {` |
| `SystemVersionSnapshot` | `interface` | [L756-L767](../../../../Hoshino-Frontend/src/types.ts#L756-L767) | `export interface SystemVersionSnapshot {` |
| `ChatUnreadSummaryResult` | `interface` | [L769-L778](../../../../Hoshino-Frontend/src/types.ts#L769-L778) | `export interface ChatUnreadSummaryResult {` |
| `CrashTriageResult` | `interface` | [L780-L789](../../../../Hoshino-Frontend/src/types.ts#L780-L789) | `export interface CrashTriageResult {` |
| `HoshinoAndroidBridge` | `interface` | [L791-L797](../../../../Hoshino-Frontend/src/types.ts#L791-L797) | `export interface HoshinoAndroidBridge {` |
| `AiProviderType` | `type` | [L805-L827](../../../../Hoshino-Frontend/src/types.ts#L805-L827) | `export type AiProviderType =` |
| `AiTestStatus` | `type` | [L815-L827](../../../../Hoshino-Frontend/src/types.ts#L815-L827) | `export type AiTestStatus = "pass" \| "warn" \| "fail"` |
| `AiSpeedTier` | `type` | [L816-L827](../../../../Hoshino-Frontend/src/types.ts#L816-L827) | `export type AiSpeedTier = "fast" \| "normal" \| "slow"` |
| `AiModelInfo` | `interface` | [L818-L827](../../../../Hoshino-Frontend/src/types.ts#L818-L827) | `export interface AiModelInfo {` |
| `AiQualityCheckItem` | `interface` | [L829-L836](../../../../Hoshino-Frontend/src/types.ts#L829-L836) | `export interface AiQualityCheckItem {` |
| `AiQualityReport` | `interface` | [L838-L853](../../../../Hoshino-Frontend/src/types.ts#L838-L853) | `export interface AiQualityReport {` |
| `AiProviderItem` | `interface` | [L855-L880](../../../../Hoshino-Frontend/src/types.ts#L855-L880) | `export interface AiProviderItem {` |
| `AiRoutingSettings` | `interface` | [L882-L893](../../../../Hoshino-Frontend/src/types.ts#L882-L893) | `export interface AiRoutingSettings {` |
| `AiCompareEntry` | `interface` | [L895-L907](../../../../Hoshino-Frontend/src/types.ts#L895-L907) | `export interface AiCompareEntry {` |
| `AiPlaygroundMode` | `type` | [L909-L930](../../../../Hoshino-Frontend/src/types.ts#L909-L930) | `export type AiPlaygroundMode =` |
| `AiPlaygroundTurn` | `interface` | [L915-L930](../../../../Hoshino-Frontend/src/types.ts#L915-L930) | `export interface AiPlaygroundTurn {` |
