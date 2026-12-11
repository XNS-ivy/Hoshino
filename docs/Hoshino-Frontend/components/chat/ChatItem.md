---
tags: [memory, frontend, components, chat]
aliases: [ChatItem]
updated: 2026-12-11
---

# `ChatItem`

> **Source Code**: [ChatItem.tsx](../../../../Hoshino-Frontend/src/components/chat/ChatItem.tsx)
> **Directory MOC**: [[Hoshino-Frontend/components/chat/README|Chat Components MOC]]

## Role & Architectural Scope
Displays a single conversation entry in [[Hoshino-Frontend/components/chat/ChatSidebar|ChatSidebar]] using `.chat-item` (`background: var(--color-bg-card)` across Dark and Light themes).

## Props & Behavior
- `ChatItemProps`: `{ chat: ChatSummary; isActive: boolean; nowMs: number; onSelect: (jid: string) => void }`
- Loads profile picture preview with initial/`<User />` fallback, active border highlight, and status badges: `Pin`, `BellOff` (muted while `muteUntil < 0 || muteUntil > nowMs`), `Archive`, and `unreadCount`.
