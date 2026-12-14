---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-14
---

# `Hoshino-Backend/src/services/analytics.ts`

**Source**: [analytics.ts](../../../../../Hoshino-Backend/src/services/analytics.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 2027
- **Symbols**: 32

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `AnalyticsPlatform` | `type` | [L5-L39](../../../../../Hoshino-Backend/src/services/analytics.ts#L5-L39) | `export type AnalyticsPlatform =` |
| `AnalyticsCategory` | `type` | [L12-L39](../../../../../Hoshino-Backend/src/services/analytics.ts#L12-L39) | `export type AnalyticsCategory =` |
| `AnalyticsRange` | `type` | [L21-L39](../../../../../Hoshino-Backend/src/services/analytics.ts#L21-L39) | `export type AnalyticsRange = "24h" \| "7d" \| "30d" \| "90d"` |
| `TrackEventInput` | `interface` | [L23-L39](../../../../../Hoshino-Backend/src/services/analytics.ts#L23-L39) | `export interface TrackEventInput {` |
| `AnalyticsQueryFilters` | `interface` | [L41-L49](../../../../../Hoshino-Backend/src/services/analytics.ts#L41-L49) | `export interface AnalyticsQueryFilters {` |
| `AnalyticsLiveEvent` | `interface` | [L51-L66](../../../../../Hoshino-Backend/src/services/analytics.ts#L51-L66) | `export interface AnalyticsLiveEvent {` |
| `AnalyticsOverview` | `interface` | [L68-L99](../../../../../Hoshino-Backend/src/services/analytics.ts#L68-L99) | `export interface AnalyticsOverview {` |
| `AnalyticsRealtime` | `interface` | [L101-L115](../../../../../Hoshino-Backend/src/services/analytics.ts#L101-L115) | `export interface AnalyticsRealtime {` |
| `AnalyticsEventSummary` | `interface` | [L117-L128](../../../../../Hoshino-Backend/src/services/analytics.ts#L117-L128) | `export interface AnalyticsEventSummary {` |
| `AnalyticsEventDetail` | `interface` | [L130-L141](../../../../../Hoshino-Backend/src/services/analytics.ts#L130-L141) | `export interface AnalyticsEventDetail {` |
| `AnalyticsCommandStats` | `interface` | [L143-L176](../../../../../Hoshino-Backend/src/services/analytics.ts#L143-L176) | `export interface AnalyticsCommandStats {` |
| `AnalyticsBlueArchiveStats` | `interface` | [L178-L203](../../../../../Hoshino-Backend/src/services/analytics.ts#L178-L203) | `export interface AnalyticsBlueArchiveStats {` |
| `AnalyticsHttpStats` | `interface` | [L205-L227](../../../../../Hoshino-Backend/src/services/analytics.ts#L205-L227) | `export interface AnalyticsHttpStats {` |
| `AnalyticsUsersRetention` | `interface` | [L229-L269](../../../../../Hoshino-Backend/src/services/analytics.ts#L229-L269) | `export interface AnalyticsUsersRetention {` |
| `AnalyticsAppRecord` | `interface` | [L271-L281](../../../../../Hoshino-Backend/src/services/analytics.ts#L271-L281) | `export interface AnalyticsAppRecord {` |
| `BufferedEvent` | `interface` | [L283-L299](../../../../../Hoshino-Backend/src/services/analytics.ts#L283-L299) | `interface BufferedEvent {` |
| `sanitizeEventName` | `function` | [L307-L314](../../../../../Hoshino-Backend/src/services/analytics.ts#L307-L314) | `function sanitizeEventName(raw: string): string {` |
| `sanitizeJsonObject` | `function` | [L316-L346](../../../../../Hoshino-Backend/src/services/analytics.ts#L316-L346) | `function sanitizeJsonObject(` |
| `rangeToHours` | `function` | [L348-L359](../../../../../Hoshino-Backend/src/services/analytics.ts#L348-L359) | `function rangeToHours(range?: AnalyticsRange): number {` |
| `rangeToDays` | `function` | [L361-L372](../../../../../Hoshino-Backend/src/services/analytics.ts#L361-L372) | `function rangeToDays(range?: AnalyticsRange): number {` |
| `normalizeFilterValue` | `function` | [L374-L377](../../../../../Hoshino-Backend/src/services/analytics.ts#L374-L377) | `function normalizeFilterValue(val?: string \| null): string \| null {` |
| `escapeCsvCell` | `function` | [L379-L386](../../../../../Hoshino-Backend/src/services/analytics.ts#L379-L386) | `function escapeCsvCell(val: unknown): string {` |
| `AnalyticsService` | `class` | [L388-L2024](../../../../../Hoshino-Backend/src/services/analytics.ts#L388-L2024) | `class AnalyticsService {` |
| `AnalyticsService.constructor` | `method` | [L396-L396](../../../../../Hoshino-Backend/src/services/analytics.ts#L396-L396) | `private constructor() {}` |
| `AnalyticsService.getInstance` | `method` | [L398-L403](../../../../../Hoshino-Backend/src/services/analytics.ts#L398-L403) | `public static getInstance(): AnalyticsService {` |
| `AnalyticsService.track` | `method` | [L408-L481](../../../../../Hoshino-Backend/src/services/analytics.ts#L408-L481) | Normalizes an incoming event payload and enqueues it for non-blocking batched DB persistence. |
| `AnalyticsService.trackBatch` | `method` | [L483-L491](../../../../../Hoshino-Backend/src/services/analytics.ts#L483-L491) | `public trackBatch(inputs: TrackEventInput[]): number {` |
| `AnalyticsService.flush` | `method` | [L496-L608](../../../../../Hoshino-Backend/src/services/analytics.ts#L496-L608) | Flushes buffered events and user upserts to PostgreSQL safely. |
| `AnalyticsService.listApps` | `method` | [L1768-L1790](../../../../../Hoshino-Backend/src/services/analytics.ts#L1768-L1790) | ────────────────────────────────────────────────────────────────────────── Measurement Protocol Apps & API Key Management ────────────────────────────────────────────────────────────────────────── |
| `AnalyticsService.deleteApp` | `method` | [L1868-L1875](../../../../../Hoshino-Backend/src/services/analytics.ts#L1868-L1875) | `public async deleteApp(appId: string): Promise<boolean> {` |
| `AnalyticsService.pruneOldEvents` | `method` | [L1899-L1911](../../../../../Hoshino-Backend/src/services/analytics.ts#L1899-L1911) | ────────────────────────────────────────────────────────────────────────── Maintenance, Testing & Cleanup ────────────────────────────────────────────────────────────────────────── |
| `AnalyticsService.emitTestEvents` | `method` | [L1950-L2023](../../../../../Hoshino-Backend/src/services/analytics.ts#L1950-L2023) | Emits a safe bundle of realistic simulated events across platforms to verify the analytics pipeline. |
