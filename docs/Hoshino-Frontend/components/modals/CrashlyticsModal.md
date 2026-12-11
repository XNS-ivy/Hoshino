---
tags: [memory, frontend, components, modals, crashlytics]
aliases: [CrashlyticsModal]
updated: 2026-12-11
---

# `CrashlyticsModal`

> **Source Code**: [CrashlyticsModal.tsx](../../../../Hoshino-Frontend/src/components/modals/CrashlyticsModal.tsx) (777 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/modals/README|Modals MOC]]

## Role & Architectural Scope
Self-hosted Crashlytics console modal wrapped in [[Hoshino-Frontend/components/ui/README|ModalShell]] (`SEC-11 // CRASHLYTICS`), providing KPI summary cards, 24h velocity bars, `SharpTabs` filtering, issue list, and delegated right-pane stack/breadcrumb inspection in [[Hoshino-Frontend/components/modals/CrashlyticsIssueDetail|CrashlyticsIssueDetail]] against [[Hoshino-Backend/routes/crashlytics|/api/crashlytics/*]].

## Props, Helpers & Style Maps
- `CrashlyticsModalProps`: `{ onClose: () => void; onSummaryChanged?: (openIssues: number) => void }`
- Shared helpers & semantic badge styles imported from [[Hoshino-Frontend/components/modals/crashlyticsHelpers|crashlyticsHelpers]]: `formatRelativeTime`, `SEVERITY_STYLE`, `PLATFORM_COLOR`.
- `export const CrashlyticsModal: React.FC<CrashlyticsModalProps>`

## State & API Integrations
- Filter states: `statusFilter` (`CrashStatus | "all"`, default `"open"`), `platformFilter`, `severityFilter`, and `searchQuery`.
- Consumes [[Hoshino-Frontend/services/api|API Client]] functions: `fetchCrashlyticsSummary`, `fetchCrashIssues`, `fetchCrashIssueDetail`, `updateCrashIssueStatus`, `deleteCrashIssue`, `clearCrashIssues`, and `triggerTestCrash`.
- Propagates updated open issue count via `onSummaryChanged` to keep the [[Hoshino-Frontend/components/dashboard/Navbar|Navbar]] badge synchronized.
- Copies issue stack traces via `copyTextToClipboard()` ([[Hoshino-Frontend/utils/clipboard|clipboard.ts]]), supporting both secure contexts and HTTP LAN origins with toast feedback on failure.
