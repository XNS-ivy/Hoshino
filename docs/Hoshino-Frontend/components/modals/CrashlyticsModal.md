---
tags: [memory, frontend, components, modals, crashlytics]
aliases: [CrashlyticsModal]
updated: 2026-12-01
---

# `CrashlyticsModal`

> **Source Code**: [CrashlyticsModal.tsx](../../../../Hoshino-Frontend/src/components/modals/CrashlyticsModal.tsx) (1080 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/modals/README|Modals MOC]]

## Role & Architectural Scope
Self-hosted Crashlytics console modal providing issue aggregation, filtering, stack trace / breadcrumb inspection, triage actions, and synthetic crash testing against [[Hoshino-Backend/routes/crashlytics|/api/crashlytics/*]].

## Props, Helpers & Style Maps
- `CrashlyticsModalProps`: `{ onClose: () => void; onSummaryChanged?: (openIssues: number) => void }`
- Internal helper `formatRelativeTime(iso: string): string`.
- `SEVERITY_STYLE`: Maps `"fatal"`, `"error"`, and `"warning"` badges.
- `PLATFORM_COLOR`: Maps `"backend"`, `"frontend"`, `"http"`, `"socket"`, and `"command"` badges.
- `export const CrashlyticsModal: React.FC<CrashlyticsModalProps>`

## State & API Integrations
- Filter states: `statusFilter` (`CrashStatus | "all"`, default `"open"`), `platformFilter`, `severityFilter`, and `searchQuery`.
- Consumes [[Hoshino-Frontend/services/api|API Client]] functions: `fetchCrashlyticsSummary`, `fetchCrashIssues`, `fetchCrashIssueDetail`, `updateCrashIssueStatus`, `deleteCrashIssue`, `clearCrashIssues`, and `triggerTestCrash`.
- Propagates updated open issue count via `onSummaryChanged` to keep the [[Hoshino-Frontend/components/dashboard/Navbar|Navbar]] badge synchronized.
