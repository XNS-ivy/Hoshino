---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/services/crashlytics.ts`

**Source**: [crashlytics.ts](../../../../../Hoshino-Backend/src/services/crashlytics.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 607
- **Symbols**: 21

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `CrashPlatform` | `type` | [L12-L26](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L12-L26) | `export type CrashPlatform =` |
| `CrashSeverity` | `type` | [L18-L26](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L18-L26) | `export type CrashSeverity = "fatal" \| "error" \| "warning"` |
| `CrashStatus` | `type` | [L19-L26](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L19-L26) | `export type CrashStatus = "open" \| "resolved" \| "ignored"` |
| `CrashBreadcrumb` | `interface` | [L21-L26](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L21-L26) | `export interface CrashBreadcrumb {` |
| `ReportCrashInput` | `interface` | [L28-L38](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L28-L38) | `export interface ReportCrashInput {` |
| `CrashIssueRecord` | `interface` | [L40-L56](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L40-L56) | `export interface CrashIssueRecord {` |
| `CrashEventRecord` | `interface` | [L58-L71](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L58-L71) | `export interface CrashEventRecord {` |
| `CrashlyticsSummary` | `interface` | [L73-L83](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L73-L83) | `export interface CrashlyticsSummary {` |
| `CrashlyticsService` | `class` | [L88-L604](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L88-L604) | `class CrashlyticsService {` |
| `CrashlyticsService.constructor` | `method` | [L94-L94](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L94-L94) | `private constructor() {}` |
| `CrashlyticsService.getInstance` | `method` | [L96-L101](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L96-L101) | `public static getInstance(): CrashlyticsService {` |
| `CrashlyticsService.addBreadcrumb` | `method` | [L106-L118](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L106-L118) | Adds an in-memory breadcrumb for backend runtime context prior to any crash. |
| `CrashlyticsService.getRecentBreadcrumbs` | `method` | [L120-L122](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L120-L122) | `public getRecentBreadcrumbs(): CrashBreadcrumb[] {` |
| `CrashlyticsService.inferPlatform` | `method` | [L127-L134](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L127-L134) | Infers platform tag from backend source file path when not explicitly provided. |
| `CrashlyticsService.normalizeForFingerprint` | `method` | [L139-L150](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L139-L150) | Normalizes dynamic numbers, UUIDs, JIDs, and timestamps so identical crashes group together. |
| `CrashlyticsService.extractTopFrame` | `method` | [L152-L159](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L152-L159) | `private extractTopFrame(stack?: string): string {` |
| `CrashlyticsService.getRuntimeTelemetry` | `method` | [L179-L188](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L179-L188) | `private getRuntimeTelemetry(): Record<string, unknown> {` |
| `CrashlyticsService.migrateLegacyLoggedErrors` | `method` | [L193-L225](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L193-L225) | Upgrades legacy generic "LoggedError" rows into semantic error names once per boot. |
| `CrashlyticsService.getSummary` | `method` | [L356-L428](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L356-L428) | Fetches aggregate Crashlytics KPIs, platform breakdown, and 24-hour event trend. |
| `CrashlyticsService.deleteIssue` | `method` | [L585-L591](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L585-L591) | Deletes a single crash issue (cascades to crash_events). |
| `CrashlyticsService.clearIssues` | `method` | [L596-L603](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L596-L603) | Clears resolved issues or purges all crash issues. |
