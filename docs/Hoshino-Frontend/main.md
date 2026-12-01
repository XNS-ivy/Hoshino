---
tags: [memory, frontend, entrypoint, main]
aliases: [main.tsx, Frontend Entrypoint]
updated: 2026-12-01
---

# `main.tsx`

> **Source Code**: [main.tsx](../../Hoshino-Frontend/src/main.tsx) (18 lines)
> **Parent Index**: [[Hoshino-Frontend/README|Frontend Root MOC]]

## Role & Architectural Scope
Bootstraps the React 19 browser application, registers global Crashlytics and Analytics listeners prior to rendering, and mounts [[Hoshino-Frontend/App|App]] inside [[Hoshino-Frontend/components/CrashErrorBoundary|CrashErrorBoundary]].

## Initialization Sequence
1. Imports `./index.css`.
2. Calls `installGlobalCrashHandlers()` from [[Hoshino-Frontend/services/crashReporter|CrashReporter]] to attach `window.error`, `unhandledrejection`, and UI click breadcrumbs.
3. Calls `installGlobalAnalyticsHandlers()` from [[Hoshino-Frontend/services/analyticsTracker|AnalyticsTracker]] to start session tracking, engagement timers, and click capture.
4. Calls `createRoot(document.getElementById("root")!).render(...)` wrapping `<CrashErrorBoundary><App /></CrashErrorBoundary>` in `<StrictMode>`.
