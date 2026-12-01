---
tags: [memory, frontend, components, dashboard, navbar]
aliases: [Navbar]
updated: 2026-12-01
---

# `Navbar`

> **Source Code**: [Navbar.tsx](../../../../Hoshino-Frontend/src/components/dashboard/Navbar.tsx) (175 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/dashboard/README|Dashboard Components MOC]]

## Role & Architectural Scope
Sticky header bar for `"Hoshino Web Console"` providing global system status, live telemetry badges, and primary navigation actions.

## Props & Exports
- `NavbarProps`: `{ isOnline: boolean; isLoading: boolean; onRefresh: () => void; onOpenCreateModal: () => void; onOpenDatabaseModal?: () => void; onOpenCrashlyticsModal?: () => void; onOpenAnalyticsModal?: () => void; openCrashCount?: number; realtimeUsers30m?: number }`
- `export const Navbar: React.FC<NavbarProps>`

## Behavior
- Embeds [[Hoshino-Frontend/components/dashboard/BackendStatus|BackendStatus]].
- Renders optional **Analytics** button showing emerald live `realtimeUsers30m` pill (`> 0`), **Crashlytics** button showing red `openCrashCount` pill (`> 0`), **Database** button, spinning **Refresh** control, and **Add Agent** primary CTA.
