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
- Renders a 404 icon, heading, explanation message, and a **Return to Dashboard** button navigating to `/`.
