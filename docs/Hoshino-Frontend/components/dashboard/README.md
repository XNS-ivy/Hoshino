---
tags: [memory, frontend, components, dashboard, moc]
aliases: [Frontend Dashboard Components MOC]
updated: 2026-12-01
---

# 🖥️ Frontend Dashboard Components (`src/components/dashboard/`)

> **Source Directory**: [Hoshino-Frontend/src/components/dashboard](../../../../Hoshino-Frontend/src/components/dashboard/)
> **Parent Index**: [[Hoshino-Frontend/components/README|Components MOC]] · **Host Page**: [[Hoshino-Frontend/pages/AgentListPage|AgentListPage]]

| File | Responsibility | Memory Note | Source |
| :--- | :--- | :--- | :--- |
| `Navbar.tsx` | Sticky top bar with Analytics, Crashlytics, Database, Refresh & Add Agent buttons | [[Hoshino-Frontend/components/dashboard/Navbar\|Navbar]] | [Navbar.tsx](../../../../Hoshino-Frontend/src/components/dashboard/Navbar.tsx) |
| `BackendStatus.tsx` | Backend connectivity badge (`Backend Connected` / `Backend Offline`) | [[Hoshino-Frontend/components/dashboard/BackendStatus\|BackendStatus]] | [BackendStatus.tsx](../../../../Hoshino-Frontend/src/components/dashboard/BackendStatus.tsx) |
| `MetricsSummary.tsx` | Aggregate KPI row computed from active agent list | [[Hoshino-Frontend/components/dashboard/MetricsSummary\|MetricsSummary]] | [MetricsSummary.tsx](../../../../Hoshino-Frontend/src/components/dashboard/MetricsSummary.tsx) |
| `MetricCard.tsx` | Reusable single KPI metric card | [[Hoshino-Frontend/components/dashboard/MetricCard\|MetricCard]] | [MetricCard.tsx](../../../../Hoshino-Frontend/src/components/dashboard/MetricCard.tsx) |
| `AgentGrid.tsx` | Responsive agent card grid with empty state & global Migrate CTA | [[Hoshino-Frontend/components/dashboard/AgentGrid\|AgentGrid]] | [AgentGrid.tsx](../../../../Hoshino-Frontend/src/components/dashboard/AgentGrid.tsx) |
| `AgentCard.tsx` | Per-agent status card with QR/Pairing prompt, Chat, Settings, Migrate, Reconnect & Delete | [[Hoshino-Frontend/components/dashboard/AgentCard\|AgentCard]] | [AgentCard.tsx](../../../../Hoshino-Frontend/src/components/dashboard/AgentCard.tsx) |
