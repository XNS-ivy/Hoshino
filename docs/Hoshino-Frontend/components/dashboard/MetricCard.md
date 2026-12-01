---
tags: [memory, frontend, components, dashboard]
aliases: [MetricCard]
updated: 2026-12-01
---

# `MetricCard`

> **Source Code**: [MetricCard.tsx](../../../../Hoshino-Frontend/src/components/dashboard/MetricCard.tsx) (35 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/dashboard/README|Dashboard Components MOC]]

## Role & Architectural Scope
Generic KPI display card consumed by [[Hoshino-Frontend/components/dashboard/MetricsSummary|MetricsSummary]].

## Exports
- `export const MetricCard: React.FC<{ title: string; value: number; icon: React.ReactNode; colorStyle?: string }>` (default `colorStyle = "var(--text-main)"`).
