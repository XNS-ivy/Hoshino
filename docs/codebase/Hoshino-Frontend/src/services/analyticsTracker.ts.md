---
tags: [codebase-mirror, auto-generated, frontend-source]
updated: 2026-12-09
---

# `Hoshino-Frontend/src/services/analyticsTracker.ts`

**Source**: [analyticsTracker.ts](../../../../../Hoshino-Frontend/src/services/analyticsTracker.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Frontend Source
- **Lines**: 265
- **Symbols**: 10

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `QueuedWebEvent` | `interface` | [L10-L23](../../../../../Hoshino-Frontend/src/services/analyticsTracker.ts#L10-L23) | `interface QueuedWebEvent {` |
| `randomToken` | `function` | [L31-L36](../../../../../Hoshino-Frontend/src/services/analyticsTracker.ts#L31-L36) | `function randomToken(): string {` |
| `getAnalyticsClientId` | `function` | [L38-L49](../../../../../Hoshino-Frontend/src/services/analyticsTracker.ts#L38-L49) | `export function getAnalyticsClientId(): string {` |
| `getAnalyticsSessionId` | `function` | [L51-L51](../../../../../Hoshino-Frontend/src/services/analyticsTracker.ts#L51-L51) | `export function getAnalyticsSessionId(): { sessionId: string; isNew: boolean } {` |
| `getDeviceInfo` | `function` | [L74-L82](../../../../../Hoshino-Frontend/src/services/analyticsTracker.ts#L74-L82) | `function getDeviceInfo(): Record<string, unknown> {` |
| `flushAnalyticsQueue` | `function` | [L84-L114](../../../../../Hoshino-Frontend/src/services/analyticsTracker.ts#L84-L114) | `export function flushAnalyticsQueue(useBeacon = false): void {` |
| `logAnalyticsEvent` | `function` | [L116-L125](../../../../../Hoshino-Frontend/src/services/analyticsTracker.ts#L116-L125) | `export function logAnalyticsEvent(` |
| `setAnalyticsUserProperty` | `function` | [L160-L179](../../../../../Hoshino-Frontend/src/services/analyticsTracker.ts#L160-L179) | `export async function setAnalyticsUserProperty(` |
| `trackPageView` | `function` | [L181-L200](../../../../../Hoshino-Frontend/src/services/analyticsTracker.ts#L181-L200) | `export function trackPageView(pathname: string, title?: string): void {` |
| `installGlobalAnalyticsHandlers` | `function` | [L205-L264](../../../../../Hoshino-Frontend/src/services/analyticsTracker.ts#L205-L264) | Installs automatic Firebase-style frontend session, engagement, and button click tracking. |
