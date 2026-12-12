---
tags: [memory, backend, routes, api, crashlytics]
aliases: [Crashlytics API, /api/crashlytics]
updated: 2026-12-11
---

# 🚦 Crashlytics Routes (`src/routes/crashlytics.ts`)

**Source Code**: [Hoshino-Backend/src/routes/crashlytics.ts](../../../Hoshino-Backend/src/routes/crashlytics.ts)

> [!NOTE]
> Elysia REST API plugin mounted under `/api/crashlytics` exposing crash ingestion, KPI summaries, issue triage, cleanup, and safe test crash simulation.

---

## 📦 Exports
- **`crashlyticsRoutes`**: Elysia plugin (`new Elysia({ prefix: "/api/crashlytics" })`).

---

## 🛣️ Endpoint Catalog

| Method | Path | Handler Logic & Validation |
| :--- | :--- | :--- |
| `GET` | `/api/crashlytics/summary` | Calls [[Hoshino-Backend/services/crashlytics\|crashlytics.getSummary()]] returning issue counts, 24h/7d event totals, platform split, and 24h hourly trend. |
| `GET` | `/api/crashlytics/issues` | Query params: `status?`, `platform?`, `severity?`, `search?`, `limit?` (default `50`). Delegates to `crashlytics.listIssues()`. |
| `GET` | `/api/crashlytics/issues/:id` | Validates positive integer `:id` (`400` if invalid, `404` if missing). Returns `{ issue, events }` via `crashlytics.getIssueDetail()`. |
| `POST` | `/api/crashlytics/report` | Ingests frontend/external crash payloads (`platform`, `severity`, `errorName`, `message`, `stack`, `source`, `agentId`, `metadata`, `breadcrumbs`). Returns `201` with `{ issueId, eventId, fingerprint }`. |
| `PATCH` | `/api/crashlytics/issues/:id/status` | Validates body `{ status: "open" \| "resolved" \| "ignored" }` and delegates to `crashlytics.updateIssueStatus()`. |
| `DELETE` | `/api/crashlytics/issues/:id` | Deletes a single issue and its cascaded events via `crashlytics.deleteIssue()`. |
| `POST` | `/api/crashlytics/clear` | Body `{ scope?: "resolved" \| "all" }` (default `"resolved"`). Calls `crashlytics.clearIssues()`. |
| `POST` | `/api/crashlytics/test` | Emits a safe simulated `CrashlyticsTestError` (`severity: "warning"`) to verify the end-to-end Crashlytics pipeline. |
| `POST` | `/api/crashlytics/issues/:id/triage` | Builds a redacted stack + breadcrumb prompt and delegates to [[Hoshino-Backend/utils/localLlm\|localLlm]] (`503 LOCAL_LLM_UNAVAILABLE` when offline) returning `{ rootCause, impactedModule, severityAssessment, suggestedFix, confidence }`. |

---

## 🔗 Cross-References
- **Service**: [[Hoshino-Backend/services/crashlytics|CrashlyticsService]]
- **Mount**: [[Hoshino-Backend/index|src/index.ts]]
- **Frontend Consumers**: [[Hoshino-Frontend/services/api|API Client]] & [[Hoshino-Frontend/services/crashReporter|Crash Reporter SDK]]
