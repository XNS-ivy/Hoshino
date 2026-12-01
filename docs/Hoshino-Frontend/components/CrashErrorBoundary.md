---
tags: [memory, frontend, components, crashlytics, error-boundary]
aliases: [CrashErrorBoundary]
updated: 2026-12-01
---

# `CrashErrorBoundary`

> **Source Code**: [CrashErrorBoundary.tsx](../../../Hoshino-Frontend/src/components/CrashErrorBoundary.tsx) (113 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/README|Components MOC]] · **Crash Reporter**: [[Hoshino-Frontend/services/crashReporter|CrashReporter]]

## Role & Architectural Scope
Top-level React ErrorBoundary wrapping [[Hoshino-Frontend/App|App]] in [[Hoshino-Frontend/main|main.tsx]] to catch fatal rendering exceptions and report component stacks to self-hosted Crashlytics.

## Class & Methods
- `export class CrashErrorBoundary extends React.Component<CrashErrorBoundaryProps, CrashErrorBoundaryState>`
  - `static getDerivedStateFromError(error: Error): CrashErrorBoundaryState` — Sets `hasError: true` and stores `error.message` (fallback `"Unexpected rendering crash"`).
  - `componentDidCatch(error: Error, info: React.ErrorInfo): void` — Invokes `reportFrontendCrash({ platform/errorName: "ReactRenderError", severity: "fatal", source: "ReactErrorBoundary", stack: error.stack, metadata: { componentStack: info.componentStack?.slice(0, 4000) } })`.
  - `render()`: Renders a recovery card displaying the error message and a **Reload Console** button (`window.location.reload()`) when `hasError` is true; otherwise renders `this.props.children`.
