---
tags: [memory, frontend, services, analytics, sdk]
aliases: [AnalyticsTracker, analyticsTracker.ts]
updated: 2026-12-01
---

# `analyticsTracker.ts`

> **Source Code**: [analyticsTracker.ts](../../../Hoshino-Frontend/src/services/analyticsTracker.ts) (264 lines)
> **Directory MOC**: [[Hoshino-Frontend/services/README|Services MOC]]

## Role & Architectural Scope
Implements the Firebase-style browser telemetry SDK that tracks anonymous client IDs, rolling 30-minute sessions, route transitions, UI engagement time, and button clicks, batching events to [[Hoshino-Backend/routes/analytics|/api/analytics/collect]].

## Constants & Internal Helpers
- Storage keys: `CLIENT_ID_KEY = "hoshino_analytics_cid"` (`localStorage`), `SESSION_ID_KEY = "hoshino_analytics_sid"` & `SESSION_TS_KEY = "hoshino_analytics_sts"` (`sessionStorage`, `SESSION_TIMEOUT_MS = 30 * 60 * 1000`, `FLUSH_INTERVAL_MS = 4000`).
- `QueuedWebEvent` (internal interface): Envelope sent to ingestion API.
- `randomToken()`: Uses `crypto.randomUUID()` with Base36 fallback.
- `getDeviceInfo()`: Captures viewport, browser language, platform, and timezone.

## Exports
- `getAnalyticsClientId(): string` — Reads or creates persistent `web-<uuid>` client identifier (`"web-ssr"` outside browser, `"web-ephemeral"` if storage throws).
- `getAnalyticsSessionId(): { sessionId: string; isNew: boolean }` — Maintains a rolling 30-minute session ID in `sessionStorage`.
- `flushAnalyticsQueue(useBeacon = false): void` — Splices up to `50` queued events and dispatches via `navigator.sendBeacon` when `useBeacon` is true, falling back to `fetch(..., { keepalive: true })`.
- `logAnalyticsEvent(eventName, params?, options?): void` — Enqueues an event (default category `"web"`, platform `"frontend"`); flushes immediately when `options.immediate` is true or queue size reaches `10`, otherwise schedules a `4000ms` timer.
- `setAnalyticsUserProperty(properties: Record<string, unknown>): Promise<void>` — Posts merged custom properties to `POST /api/analytics/user-properties`.
- `trackPageView(pathname: string, title?: string): void` — Emits `user_engagement` for the previous path when dwell time `>= 500ms` and logs `page_view`.
- `installGlobalAnalyticsHandlers(): void` — Idempotently emits `session_start` for new sessions, attaches `visibilitychange` (logging `user_engagement` if elapsed `>= 1000ms` and flushing via beacon), `pagehide` beacon flush, and capture-phase `click` tracking (`ui_click` via `data-analytics-label`, text, or `title`).

## Error Handling
- Wraps `localStorage`, `sessionStorage`, `sendBeacon`, and `fetch` calls safely so telemetry failures never disrupt the UI.
