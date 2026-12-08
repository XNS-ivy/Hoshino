---
tags: [memory, frontend, components, modals, analytics]
aliases: [AnalyticsModal]
updated: 2026-12-09
---

# `AnalyticsModal`

> **Source Code**: [AnalyticsModal.tsx](../../../../Hoshino-Frontend/src/components/modals/AnalyticsModal.tsx)
> **Directory MOC**: [[Hoshino-Frontend/components/modals/README|Modals MOC]]

## Role & Architectural Scope
Full-width [[Hoshino-Frontend/components/ui/README|ModalShell]] dialog embedding [[Hoshino-Frontend/components/analytics/AnalyticsDashboard|AnalyticsDashboard]] (`mode="modal"`) directly from [[Hoshino-Frontend/pages/AgentListPage|AgentListPage]].

## Props & Behavior
- `AnalyticsModalProps`: `{ onClose: () => void; onRealtimeCountChanged?: (activeUsers30m: number) => void }`
- Closes via backdrop click or stacked `Escape` key via `ModalShell`, and renders as a bottom sheet on mobile (`<= 768px`).
- Renders a header **Full Page** action button that closes the modal and navigates to `/analytics` ([[Hoshino-Frontend/pages/AnalyticsPage|AnalyticsPage]]).
