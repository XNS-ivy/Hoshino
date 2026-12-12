---
tags: [memory, moc, architecture, hoshino]
aliases: [Architecture Blueprints MOC, System Architecture]
updated: 2026-12-11
---

# 🏛️ Hoshino Cross-Cutting Architecture Blueprints (`docs/architecture/`)

> [!NOTE]
> Permanent system-level architecture blueprints, design decision records, and cross-subsystem integration references consolidated into the Obsidian Memory Vault.
> **Parent Hub**: [[README|Internal Memory Hub]] · **Tasks**: [[tasks/README|Task Tracker]]

---

## 📑 Blueprint Notes
- [[architecture/analytics|Self-Hosted Hoshino Analytics Architecture]] — Full-stack telemetry architecture diagram, 6 key design decisions, PostgreSQL DDL (`analytics_apps`, `analytics_events`, `analytics_users`), backend/frontend instrumentation map, and CI/E2E verification matrix.
- [[architecture/android-version|Hoshino Android Version Architecture & Implementation Plan]] — End-to-end `arm64-v8a` self-hosted Android design (`nodejs-mobile` `:container` process isolation + `@electric-sql/pglite` WASM Postgres + Layer-2 Slot A/B GitHub Releases OTA + `llama.cpp` JNI `127.0.0.1:8081` + Sakura Sharp Compose UI + 4-phase task plan `TASK-041`..`TASK-044`).
- [[architecture/figcraft-mcp|FigCraft MCP Server & Tooling Reference]] — `figcraft-cli v0.18.1` MCP toolset, JSON-RPC capabilities, resource URIs, command groups, and workspace sandbox boundaries supporting [figcraft-design](../../.agents/skills/figcraft-design/SKILL.md).

---

## 🔗 Subsystem Entry Points
- **Backend Memory**: [[Hoshino-Backend/README|Hoshino-Backend MOC]]
- **Frontend Memory**: [[Hoshino-Frontend/README|Hoshino-Frontend MOC]]
- **Android Container**: [[android/README|Hoshino Android MOC]]
- **Workspace Rules & Skills**: [`.agents/rules/`](../../.agents/rules/) · [`.agents/skills/`](../../.agents/skills/)
