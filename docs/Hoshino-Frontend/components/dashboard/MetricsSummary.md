---
tags: [memory, frontend, components, dashboard]
aliases: [MetricsSummary]
updated: 2026-12-01
---

# `MetricsSummary`

> **Source Code**: [MetricsSummary.tsx](../../../../Hoshino-Frontend/src/components/dashboard/MetricsSummary.tsx) (55 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/dashboard/README|Dashboard Components MOC]]

## Role & Architectural Scope
Derives real-time multi-agent KPI counts and displays four [[Hoshino-Frontend/components/dashboard/MetricCard|MetricCard]] tiles across the dashboard top strip.

## Exports
- `export const MetricsSummary: React.FC<{ agents: Agent[] }>` — Computes `totalAgents`, `connectedCount` (`status === "connected"`), `authRequiredCount` (`status === "pairing_code" || status === "qr_code"`), and `disconnectedCount` (`status === "disconnected"`).
