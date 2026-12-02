---
tags: [memory, backend, routes, api, analytics, measurement-protocol]
aliases: [Analytics API, /api/analytics, Measurement Protocol]
updated: 2026-12-01
---

# 🚦 Analytics Routes (`src/routes/analytics.ts`)

**Source Code**: [Hoshino-Backend/src/routes/analytics.ts](../../../Hoshino-Backend/src/routes/analytics.ts)

> [!NOTE]
> Elysia REST API plugin mounted under `/api/analytics` serving Firebase-style Measurement Protocol ingestion, real-time & historical analytics queries, JSON/CSV exports, and external app API key management.

---

## 📦 Exports
- **`analyticsRoutes`**: Elysia plugin (`new Elysia({ prefix: "/api/analytics" })`).

---

## 🛣️ Endpoint Catalog

### Measurement Protocol Ingestion
| Method | Path | Auth & Behavior |
| :--- | :--- | :--- |
| `POST` | `/api/analytics/collect` | Accepts single event or `{ events: [...] }` batch as `application/json` or `text/plain` (`navigator.sendBeacon`). Validates `x-analytics-key` header or `?apiKey=` query param for external apps (`401` invalid key, `403` disabled app, `202` accepted). Defaults to `hoshino-internal` when no external key/appId is supplied. |
| `POST` | `/api/analytics/user-properties` | Merges Firebase-style user properties into `public.analytics_users` via `analytics.setUserProperties()`. Supports `x-analytics-key` for external apps. |
| `POST` | `/api/analytics/test` | Emits 4 safe simulated events via `analytics.emitTestEvents()` to verify the end-to-end ingestion & dashboard pipeline. |

### Query & Export Endpoints
All query endpoints accept optional query parameters: `range` (`24h | 7d | 30d | 90d`), `appId`, `agentId`, `platform`, `category`.

| Method | Path | Handler Logic |
| :--- | :--- | :--- |
| `GET` | `/api/analytics/overview` | Delegates to [[Hoshino-Backend/services/analytics\|analytics.getOverview()]]. |
| `GET` | `/api/analytics/realtime` | Delegates to `analytics.getRealtime()` (30m active users, per-minute pulse, DebugView feed). |
| `GET` | `/api/analytics/events` | Ranked event summary catalog (`search?`, `limit?`). |
| `GET` | `/api/analytics/events/:eventName` | Parameter key/value distributions & latest 25 occurrences for `:eventName`. |
| `GET` | `/api/analytics/commands` | Top WhatsApp commands leaderboard (Avg/P95 latency), anti-spam funnel, message types, group vs DM split. |
| `GET` | `/api/analytics/bluearchive` | Blue Archive economy totals, Pyroxenes spent, and top active Senseis. |
| `GET` | `/api/analytics/users` | DAU/WAU/MAU, stickiness, top users, top WhatsApp groups, 7×24 heatmap, 7-day cohort retention. |
| `GET` | `/api/analytics/http` | Normalized HTTP API route volume, 2xx/4xx/5xx distribution, Avg/P95 latency. |
| `GET` | `/api/analytics/export` | `?format=csv\|json` — returns downloadable `Response` with `Content-Disposition: attachment`. |

### App Key Management & Cleanup
| Method | Path | Handler Logic |
| :--- | :--- | :--- |
| `GET` | `/api/analytics/apps` | Lists all registered apps, API keys, event totals, and last activity timestamp. |
| `POST` | `/api/analytics/apps` | Body `{ name, platform? }` → creates external app with generated `hsh_anl_...` API key (`201`). |
| `PATCH` | `/api/analytics/apps/:appId` | Body `{ isActive: boolean }` → enables/disables external app (`400` if `hoshino-internal`, `404` if missing). |
| `DELETE` | `/api/analytics/apps/:appId` | Deletes external app (`400` if `hoshino-internal`). |
| `POST` | `/api/analytics/clear` | Body `{ scope?: "older_than_30d" \| "all" \| "app", appId? }` → purges matching events/users. |

---

## 🔗 Cross-References
- **System Blueprint**: [[architecture/analytics|Self-Hosted Analytics Architecture & Verification]]
- **Service**: [[Hoshino-Backend/services/analytics|AnalyticsService]]
- **Mount**: [[Hoshino-Backend/index|src/index.ts]]
- **Frontend Consumers**: [[Hoshino-Frontend/services/api|API Client]] & [[Hoshino-Frontend/services/analyticsTracker|Analytics Tracker SDK]]
