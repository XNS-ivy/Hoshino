---
tags: [memory, frontend, components, modals, analytics]
aliases: [AnalyticsModal]
updated: 2026-12-01
---

# `AnalyticsModal`

> **Source Code**: [AnalyticsModal.tsx](../../../../Hoshino-Frontend/src/components/modals/AnalyticsModal.tsx) (61 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/modals/README|Modals MOC]]

## Role & Architectural Scope
Glassmorphism backdrop dialog embedding [[Hoshino-Frontend/components/analytics/AnalyticsDashboard|AnalyticsDashboard]] (`mode="modal"`) directly from [[Hoshino-Frontend/pages/AgentListPage|AgentListPage]].

## Props & Behavior
- `AnalyticsModalProps`: `{ onClose: () => void; onRealtimeCountChanged?: (activeUsers30m: number) => void }`
- Closes on backdrop click (`e.target === e.currentTarget`).
- Supports `onExpandFullPage` by closing the modal and navigating to `/analytics` ([[Hoshino-Frontend/pages/AnalyticsPage|AnalyticsPage]]).
