---
tags: [memory, frontend, services, moc]
aliases: [Frontend Services MOC]
updated: 2026-12-01
---

# 🌐 Frontend Services (`src/services/`)

> **Source Directory**: [Hoshino-Frontend/src/services](../../../Hoshino-Frontend/src/services/)
> **Parent Index**: [[Hoshino-Frontend/README|Frontend Root MOC]]

| Module | Core Responsibilities | Memory Note | Source |
| :--- | :--- | :--- | :--- |
| `api.ts` | REST client for Agents, Database, Logs, Migration, Crashlytics & Analytics | [[Hoshino-Frontend/services/api\|api]] | [api.ts](../../../Hoshino-Frontend/src/services/api.ts) |
| `analyticsTracker.ts` | Firebase-style web telemetry SDK with batching, engagement & `sendBeacon` flush | [[Hoshino-Frontend/services/analyticsTracker\|analyticsTracker]] | [analyticsTracker.ts](../../../Hoshino-Frontend/src/services/analyticsTracker.ts) |
| `crashReporter.ts` | Global frontend error, unhandled rejection & UI breadcrumb reporter | [[Hoshino-Frontend/services/crashReporter\|crashReporter]] | [crashReporter.ts](../../../Hoshino-Frontend/src/services/crashReporter.ts) |
