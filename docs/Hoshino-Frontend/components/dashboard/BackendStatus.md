---
tags: [memory, frontend, components, dashboard]
aliases: [BackendStatus]
updated: 2026-12-01
---

# `BackendStatus`

> **Source Code**: [BackendStatus.tsx](../../../../Hoshino-Frontend/src/components/dashboard/BackendStatus.tsx) (40 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/dashboard/README|Dashboard Components MOC]]

## Role & Architectural Scope
Status pill embedded inside [[Hoshino-Frontend/components/dashboard/Navbar|Navbar]] indicating whether the Hoshino Backend HTTP API is reachable.

## Exports
- `export const BackendStatus: React.FC<{ isOnline: boolean }>` — Renders green `Wifi` badge (`"Backend Connected"`) or red `WifiOff` badge (`"Backend Offline"`).
