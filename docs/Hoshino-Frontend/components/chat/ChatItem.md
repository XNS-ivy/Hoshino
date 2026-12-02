---
tags: [memory, frontend, components, chat]
aliases: [ChatItem]
updated: 2026-12-02
---

# `ChatItem`

> **Source Code**: [ChatItem.tsx](../../../../Hoshino-Frontend/src/components/chat/ChatItem.tsx)
> **Directory MOC**: [[Hoshino-Frontend/components/chat/README|Chat Components MOC]]

## Role & Architectural Scope
Displays a single conversation entry in [[Hoshino-Frontend/components/chat/ChatSidebar|ChatSidebar]].

## Props & Behavior
- `ChatItemProps`: `{ chat: ChatSummary; isActive: boolean; nowMs: number; onSelect: (jid: string) => void }`
- Loads profile picture preview with initial/`<User />` fallback, active border highlight, and status badges: `Pin`, `BellOff` (muted while `muteUntil < 0 || muteUntil > nowMs`), `Archive`, and `unreadCount`.
