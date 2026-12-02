---
tags: [memory, moc, backend, services]
aliases: [Services MOC, Backend Services Index]
updated: 2026-12-01
---

# ⚙️ Hoshino Backend - Services MOC

> [!NOTE]
> Map of Content for singleton application services under `Hoshino-Backend/src/services/`.
> Jump to directory: [src/services](../../../Hoshino-Backend/src/services)

## 📑 Service Modules
- [[Hoshino-Backend/services/analytics|Analytics Service (`analytics.ts`)]] — Self-hosted Firebase-style event batching, Realtime DebugView, cohort retention, P95 latency, and CSV/JSON export.
- [[Hoshino-Backend/services/commandLoader|Command Loader (`commandLoader.ts`)]] — Dynamic recursive command discovery, 3-layer RBAC + 5 Security Shields, rate limiting, and AI delegation guardrails.
- [[Hoshino-Backend/services/contextBuilder|Context Builder (`contextBuilder.ts`)]] — Zero-cost `CommandContext` factory, single-flight lazy resolvers, and WhatsApp LID/PN identity unification.
- [[Hoshino-Backend/services/crashlytics|Crashlytics Service (`crashlytics.ts`)]] — SHA-256 crash grouping, breadcrumb ring buffer, regression reopening, and KPIs.
- [[Hoshino-Backend/services/databaseMaintenance|Database Maintenance (`databaseMaintenance.ts`)]] — 6-hour scheduled message pruning, log retention cleanup, and analytics pruning.
- [[Hoshino-Backend/services/reminderScheduler|Reminder Scheduler (`reminderScheduler.ts`)]] — 15-second persistent reminder dispatcher sending WhatsApp `@mention` alerts across active sockets.
- [[Hoshino-Backend/services/wsManager|WebSocket Manager (`wsManager.ts`)]] — Per-agent real-time subscriber registry and event broadcaster.

## 🧭 Navigation
- **Parent MOC**: [[Hoshino-Backend/README|Hoshino Backend MOC]]
- **Consumers**: [[Hoshino-Backend/index|src/index.ts]], [[Hoshino-Backend/modules/baileys/README|Baileys Module MOC]], [[Hoshino-Backend/routes/README|Routes MOC]]
