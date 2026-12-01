---
tags: [memory, frontend, components, chat]
aliases: [ChatItem]
updated: 2026-12-01
---

# `ChatItem`

> **Source Code**: [ChatItem.tsx](../../../../Hoshino-Frontend/src/components/chat/ChatItem.tsx) (79 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/chat/README|Chat Components MOC]]

## Role & Architectural Scope
Displays a single conversation entry in [[Hoshino-Frontend/components/chat/ChatSidebar|ChatSidebar]].

## Props & Behavior
- `ChatItemProps`: `{ chat: ChatSummary; isActive: boolean; onSelect: (jid: string) => void }`
- Loads profile picture from `${API_BASE_URL}/api/agents/${chat.agentId}/avatar?jid=${encodeURIComponent(chat.jid)}`, hiding the `<img>` and falling back to initial letter / `<User />` icon on image load error.
- Shows display name (fallback `chat.jid.split("@")[0]`), raw JID, active highlight border, and `unreadCount` badge when `> 0`.
