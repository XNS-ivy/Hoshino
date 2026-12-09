---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/services/crashlytics.ts`

**Source**: [crashlytics.ts](../../../../../Hoshino-Backend/src/services/crashlytics.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 607
- **Symbols**: 21

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `CrashPlatform` | `type` | [L10-L24](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L10-L24) | `export type CrashPlatform =` |
| `CrashSeverity` | `type` | [L16-L24](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L16-L24) | `export type CrashSeverity = "fatal" \| "error" \| "warning"` |
| `CrashStatus` | `type` | [L17-L24](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L17-L24) | `export type CrashStatus = "open" \| "resolved" \| "ignored"` |
| `CrashBreadcrumb` | `interface` | [L19-L24](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L19-L24) | `export interface CrashBreadcrumb {` |
| `ReportCrashInput` | `interface` | [L26-L36](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L26-L36) | `export interface ReportCrashInput {` |
| `CrashIssueRecord` | `interface` | [L38-L54](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L38-L54) | `export interface CrashIssueRecord {` |
| `CrashEventRecord` | `interface` | [L56-L69](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L56-L69) | `export interface CrashEventRecord {` |
| `CrashlyticsSummary` | `interface` | [L71-L81](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L71-L81) | `export interface CrashlyticsSummary {` |
| `CrashlyticsService` | `class` | [L86-L604](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L86-L604) | `class CrashlyticsService {` |
| `CrashlyticsService.constructor` | `method` | [L92-L92](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L92-L92) | `private constructor() {}` |
| `CrashlyticsService.getInstance` | `method` | [L94-L99](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L94-L99) | `public static getInstance(): CrashlyticsService {` |
| `CrashlyticsService.addBreadcrumb` | `method` | [L104-L116](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L104-L116) | Adds an in-memory breadcrumb for backend runtime context prior to any crash. |
| `CrashlyticsService.getRecentBreadcrumbs` | `method` | [L118-L120](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L118-L120) | `public getRecentBreadcrumbs(): CrashBreadcrumb[] {` |
| `CrashlyticsService.inferPlatform` | `method` | [L125-L132](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L125-L132) | Infers platform tag from backend source file path when not explicitly provided. |
| `CrashlyticsService.normalizeForFingerprint` | `method` | [L137-L148](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L137-L148) | Normalizes dynamic numbers, UUIDs, JIDs, and timestamps so identical crashes group together. |
| `CrashlyticsService.extractTopFrame` | `method` | [L150-L157](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L150-L157) | `private extractTopFrame(stack?: string): string {` |
| `CrashlyticsService.getRuntimeTelemetry` | `method` | [L179-L188](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L179-L188) | `private getRuntimeTelemetry(): Record<string, unknown> {` |
| `CrashlyticsService.migrateLegacyLoggedErrors` | `method` | [L193-L225](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L193-L225) | Upgrades legacy generic "LoggedError" rows into semantic error names once per boot. |
| `CrashlyticsService.getSummary` | `method` | [L356-L428](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L356-L428) | Fetches aggregate Crashlytics KPIs, platform breakdown, and 24-hour event trend. |
| `CrashlyticsService.deleteIssue` | `method` | [L585-L591](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L585-L591) | Deletes a single crash issue (cascades to crash_events). |
| `CrashlyticsService.clearIssues` | `method` | [L596-L603](../../../../../Hoshino-Backend/src/services/crashlytics.ts#L596-L603) | Clears resolved issues or purges all crash issues. |
