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
| `/` | `LandingPage` | Showcase hero, KPI highlights & `/console` / `/analytics` entrypoints | [[Hoshino-Frontend/pages/LandingPage\|LandingPage]] | [LandingPage.tsx](../../../Hoshino-Frontend/src/pages/LandingPage.tsx) |
| `/console` | `AgentListPage` | Multi-agent dashboard, 3s polling, KPIs & modal orchestration | [[Hoshino-Frontend/pages/AgentListPage\|AgentListPage]] | [AgentListPage.tsx](../../../Hoshino-Frontend/src/pages/AgentListPage.tsx) |
| `/console/agents/:agentId` *(+ `/agents/:agentId` redirect)* | `AgentDetailPage` | Direct agent detail hub launching Live Chat & 8-card Settings matrix | [[Hoshino-Frontend/pages/AgentDetailPage\|AgentDetailPage]] | [AgentDetailPage.tsx](../../../Hoshino-Frontend/src/pages/AgentDetailPage.tsx) |
| `/analytics` | `AnalyticsPage` | Full-page self-hosted Hoshino Analytics console | [[Hoshino-Frontend/pages/AnalyticsPage\|AnalyticsPage]] | [AnalyticsPage.tsx](../../../Hoshino-Frontend/src/pages/AnalyticsPage.tsx) |
| `*` | `NotFoundPage` | 404 exception screen with sharp card & link back to `/console` | [[Hoshino-Frontend/pages/NotFoundPage\|NotFoundPage]] | [NotFoundPage.tsx](../../../Hoshino-Frontend/src/pages/NotFoundPage.tsx) |
