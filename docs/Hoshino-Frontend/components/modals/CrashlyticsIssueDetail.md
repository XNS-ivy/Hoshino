---
tags: [memory, frontend, components, modals, crashlytics]
aliases: [CrashlyticsIssueDetail]
updated: 2026-12-09
---

# `CrashlyticsIssueDetail`

> **Source Code**: [CrashlyticsIssueDetail.tsx](../../../../Hoshino-Frontend/src/components/modals/CrashlyticsIssueDetail.tsx)
> **Directory MOC**: [[Hoshino-Frontend/components/modals/README|Modals MOC]]

## Role & Architectural Scope
Right-pane crash diagnostic inspector extracted from [[Hoshino-Frontend/components/modals/CrashlyticsModal|CrashlyticsModal]], rendering severity/platform/status tags, triage action buttons (`Resolve`, `Reopen`, `Ignore`, `Delete`), occurrence switcher, stack trace viewer with clipboard copy, metadata grid, and breadcrumb timeline.

## Exports
- `export const CrashlyticsIssueDetail: React.FC<CrashlyticsIssueDetailProps>`
