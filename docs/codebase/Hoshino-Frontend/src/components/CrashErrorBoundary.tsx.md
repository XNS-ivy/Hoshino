---
tags: [codebase-mirror, auto-generated, frontend-source]
updated: 2026-12-08
---

# `Hoshino-Frontend/src/components/CrashErrorBoundary.tsx`

**Source**: [CrashErrorBoundary.tsx](../../../../../Hoshino-Frontend/src/components/CrashErrorBoundary.tsx) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Frontend Source
- **Lines**: 112
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `CrashErrorBoundaryProps` | `interface` | [L5-L7](../../../../../Hoshino-Frontend/src/components/CrashErrorBoundary.tsx#L5-L7) | `interface CrashErrorBoundaryProps {` |
| `CrashErrorBoundaryState` | `interface` | [L9-L12](../../../../../Hoshino-Frontend/src/components/CrashErrorBoundary.tsx#L9-L12) | `interface CrashErrorBoundaryState {` |
| `CrashErrorBoundary` | `class` | [L15-L111](../../../../../Hoshino-Frontend/src/components/CrashErrorBoundary.tsx#L15-L111) | Top-level React error boundary wired into Hoshino Crashlytics reporting. |
| `CrashErrorBoundary.constructor` | `method` | [L19-L22](../../../../../Hoshino-Frontend/src/components/CrashErrorBoundary.tsx#L19-L22) | `constructor(props: CrashErrorBoundaryProps) {` |
| `CrashErrorBoundary.getDerivedStateFromError` | `method` | [L24-L29](../../../../../Hoshino-Frontend/src/components/CrashErrorBoundary.tsx#L24-L29) | `static getDerivedStateFromError(error: Error): CrashErrorBoundaryState {` |
| `CrashErrorBoundary.componentDidCatch` | `method` | [L31-L42](../../../../../Hoshino-Frontend/src/components/CrashErrorBoundary.tsx#L31-L42) | `override componentDidCatch(error: Error, info: React.ErrorInfo): void {` |
| `CrashErrorBoundary.render` | `method` | [L44-L110](../../../../../Hoshino-Frontend/src/components/CrashErrorBoundary.tsx#L44-L110) | `override render(): React.ReactNode {` |
