---
tags: [memory, frontend, components, chat]
aliases: [ChatSidebar]
updated: 2026-12-01
---

# `ChatSidebar`

> **Source Code**: [ChatSidebar.tsx](../../../../Hoshino-Frontend/src/components/chat/ChatSidebar.tsx) (97 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/chat/README|Chat Components MOC]]

## Role & Architectural Scope
Renders the left sidebar of [[Hoshino-Frontend/components/ChatConsoleModal|ChatConsoleModal]] showing existing chats and allowing an operator to start a new chat by entering a phone number or JID.

## Props & Behavior
- `ChatSidebarProps`: `{ chats: ChatSummary[]; activeJid: string | null; isLoading: boolean; onSelectChat: (jid: string) => void }`
- `handleStartNewChat()`: Normalizes bare phone digits into `<digits>@s.whatsapp.net` when `@` is absent and triggers `onSelectChat(formatted)`.
- Renders loading state, empty state (`"No chat conversations yet."`), or list of [[Hoshino-Frontend/components/chat/ChatItem|ChatItem]] entries.
