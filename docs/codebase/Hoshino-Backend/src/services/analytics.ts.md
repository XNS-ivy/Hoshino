---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/services/analytics.ts`

**Source**: [analytics.ts](../../../../../Hoshino-Backend/src/services/analytics.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 2017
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
| `AnalyticsBlueArchiveStats` | `interface` | [L178-L199](../../../../../Hoshino-Backend/src/services/analytics.ts#L178-L199) | `export interface AnalyticsBlueArchiveStats {` |
| `AnalyticsHttpStats` | `interface` | [L201-L223](../../../../../Hoshino-Backend/src/services/analytics.ts#L201-L223) | `export interface AnalyticsHttpStats {` |
| `AnalyticsUsersRetention` | `interface` | [L225-L265](../../../../../Hoshino-Backend/src/services/analytics.ts#L225-L265) | `export interface AnalyticsUsersRetention {` |
| `AnalyticsAppRecord` | `interface` | [L267-L277](../../../../../Hoshino-Backend/src/services/analytics.ts#L267-L277) | `export interface AnalyticsAppRecord {` |
| `BufferedEvent` | `interface` | [L279-L295](../../../../../Hoshino-Backend/src/services/analytics.ts#L279-L295) | `interface BufferedEvent {` |
| `sanitizeEventName` | `function` | [L303-L310](../../../../../Hoshino-Backend/src/services/analytics.ts#L303-L310) | `function sanitizeEventName(raw: string): string {` |
| `sanitizeJsonObject` | `function` | [L312-L342](../../../../../Hoshino-Backend/src/services/analytics.ts#L312-L342) | `function sanitizeJsonObject(` |
| `rangeToHours` | `function` | [L344-L355](../../../../../Hoshino-Backend/src/services/analytics.ts#L344-L355) | `function rangeToHours(range?: AnalyticsRange): number {` |
| `rangeToDays` | `function` | [L357-L368](../../../../../Hoshino-Backend/src/services/analytics.ts#L357-L368) | `function rangeToDays(range?: AnalyticsRange): number {` |
| `normalizeFilterValue` | `function` | [L370-L373](../../../../../Hoshino-Backend/src/services/analytics.ts#L370-L373) | `function normalizeFilterValue(val?: string \| null): string \| null {` |
| `escapeCsvCell` | `function` | [L375-L382](../../../../../Hoshino-Backend/src/services/analytics.ts#L375-L382) | `function escapeCsvCell(val: unknown): string {` |
| `AnalyticsService` | `class` | [L384-L2014](../../../../../Hoshino-Backend/src/services/analytics.ts#L384-L2014) | `class AnalyticsService {` |
| `AnalyticsService.constructor` | `method` | [L392-L392](../../../../../Hoshino-Backend/src/services/analytics.ts#L392-L392) | `private constructor() {}` |
| `AnalyticsService.getInstance` | `method` | [L394-L399](../../../../../Hoshino-Backend/src/services/analytics.ts#L394-L399) | `public static getInstance(): AnalyticsService {` |
| `AnalyticsService.track` | `method` | [L404-L476](../../../../../Hoshino-Backend/src/services/analytics.ts#L404-L476) | Normalizes an incoming event payload and enqueues it for non-blocking batched DB persistence. |
| `AnalyticsService.trackBatch` | `method` | [L478-L486](../../../../../Hoshino-Backend/src/services/analytics.ts#L478-L486) | `public trackBatch(inputs: TrackEventInput[]): number {` |
| `AnalyticsService.flush` | `method` | [L491-L603](../../../../../Hoshino-Backend/src/services/analytics.ts#L491-L603) | Flushes buffered events and user upserts to PostgreSQL safely. |
| `AnalyticsService.listApps` | `method` | [L1758-L1780](../../../../../Hoshino-Backend/src/services/analytics.ts#L1758-L1780) | ────────────────────────────────────────────────────────────────────────── Measurement Protocol Apps & API Key Management ────────────────────────────────────────────────────────────────────────── |
| `AnalyticsService.deleteApp` | `method` | [L1858-L1865](../../../../../Hoshino-Backend/src/services/analytics.ts#L1858-L1865) | `public async deleteApp(appId: string): Promise<boolean> {` |
| `AnalyticsService.pruneOldEvents` | `method` | [L1889-L1901](../../../../../Hoshino-Backend/src/services/analytics.ts#L1889-L1901) | ────────────────────────────────────────────────────────────────────────── Maintenance, Testing & Cleanup ────────────────────────────────────────────────────────────────────────── |
| `AnalyticsService.emitTestEvents` | `method` | [L1940-L2013](../../../../../Hoshino-Backend/src/services/analytics.ts#L1940-L2013) | Emits a safe bundle of realistic simulated events across platforms to verify the analytics pipeline. |
