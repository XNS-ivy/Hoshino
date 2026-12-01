---
tags: [memory, frontend, pages, moc]
aliases: [Frontend Pages MOC]
updated: 2026-12-01
---

# 📄 Frontend Pages (`src/pages/`)

> **Source Directory**: [Hoshino-Frontend/src/pages](../../../Hoshino-Frontend/src/pages/)
> **Parent Index**: [[Hoshino-Frontend/README|Frontend Root MOC]] · **Router**: [[Hoshino-Frontend/App|App.tsx]]

| Route | Component | Responsibility | Memory Note | Source |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `AgentListPage` | Multi-agent dashboard, 3s polling, KPIs & modal orchestration | [[Hoshino-Frontend/pages/AgentListPage\|AgentListPage]] | [AgentListPage.tsx](../../../Hoshino-Frontend/src/pages/AgentListPage.tsx) |
| `/agents/:agentId` | `AgentDetailPage` | Direct agent detail page launching Live Chat or Settings | [[Hoshino-Frontend/pages/AgentDetailPage\|AgentDetailPage]] | [AgentDetailPage.tsx](../../../Hoshino-Frontend/src/pages/AgentDetailPage.tsx) |
| `/analytics` | `AnalyticsPage` | Full-page self-hosted Hoshino Analytics console | [[Hoshino-Frontend/pages/AnalyticsPage\|AnalyticsPage]] | [AnalyticsPage.tsx](../../../Hoshino-Frontend/src/pages/AnalyticsPage.tsx) |
| `*` | `NotFoundPage` | 404 fallback view with link back to `/` | [[Hoshino-Frontend/pages/NotFoundPage\|NotFoundPage]] | [NotFoundPage.tsx](../../../Hoshino-Frontend/src/pages/NotFoundPage.tsx) |
