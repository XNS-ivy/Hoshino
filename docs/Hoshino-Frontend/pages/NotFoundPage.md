---
tags: [memory, frontend, page, not-found]
aliases: [NotFoundPage, 404 Page]
updated: 2026-12-01
---

# `NotFoundPage`

> **Source Code**: [NotFoundPage.tsx](../../../Hoshino-Frontend/src/pages/NotFoundPage.tsx) (26 lines)
> **Directory MOC**: [[Hoshino-Frontend/pages/README|Pages MOC]]

## Role & Architectural Scope
Fallback route (`*`) displayed when a user navigates to an unmatched frontend path.

## Exports
- `export const NotFoundPage: React.FC`

## Behavior
- Renders sharp 404 hero card with `BlueprintBackground` (`SEC-07 // ROUTE-404`), header status pill (`404 // ROUTE ERROR`), `ThemeToggle`, `EyebrowTag`, `Bot` emblem, explanation message, and **Return to Dashboard** CTA navigating to `/console`.
