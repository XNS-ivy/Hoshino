---
tags: [memory, frontend, components, chat]
aliases: [ChatSidebar]
updated: 2026-12-02
---

# `ChatSidebar`

> **Source Code**: [ChatSidebar.tsx](../../../../Hoshino-Frontend/src/components/chat/ChatSidebar.tsx)
> **Directory MOC**: [[Hoshino-Frontend/components/chat/README|Chat Components MOC]]

## Role & Architectural Scope
Renders the left sidebar of [[Hoshino-Frontend/components/ChatConsoleModal|ChatConsoleModal]] with Inbox/Archived filtering and phone-number JID creation.

## Props & Behavior
- `ChatSidebarProps`: `{ chats: ChatSummary[]; activeJid: string | null; isLoading: boolean; onSelectChat: (jid: string) => void }`
- Splits conversations into `Inbox` (`!isArchived`) and `Archived` (`isArchived`) tabs with live counts.
- Supports `Enter` key submission in the new-phone input and normalizes digits into `<digits>@s.whatsapp.net`.
