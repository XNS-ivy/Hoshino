---
tags: [memory, frontend, services, crashlytics]
aliases: [CrashReporter, crashReporter.ts]
updated: 2026-12-01
---

# `crashReporter.ts`

> **Source Code**: [crashReporter.ts](../../../Hoshino-Frontend/src/services/crashReporter.ts) (112 lines)
> **Directory MOC**: [[Hoshino-Frontend/services/README|Services MOC]]

## Role & Architectural Scope
Captures unhandled browser errors, promise rejections, React boundary crashes, and user interaction breadcrumbs, reporting them to [[Hoshino-Backend/routes/crashlytics|/api/crashlytics/report]].

## Constants & Exports
- `MAX_BREADCRUMBS = 20`: In-memory FIFO ring buffer of recent UI breadcrumbs.
- `recordUiBreadcrumb(source: string, message: string, level: "info" | "warn" | "error" = "info"): void` — Pushes a truncated (`<= 240` chars) timestamped breadcrumb into `uiBreadcrumbs`.
- `reportFrontendCrash(params: { errorName?: string; message: string; stack?: string; source?: string; severity?: CrashSeverity; metadata?: Record<string, unknown> }): Promise<void>` — Sends `platform: "frontend"` payload with `url`, `userAgent`, `viewport`, and snapshot of `uiBreadcrumbs` to `POST /api/crashlytics/report` with `keepalive: true`.
- `installGlobalCrashHandlers(): void` — Idempotently registers `lifecycle` start breadcrumb, `window.error`, `window.unhandledrejection`, and capture-phase `click` breadcrumbs (`button, a`).

## Error Handling
- Swallows transport exceptions inside `reportFrontendCrash` to prevent cascading crash loops if the backend is offline.
