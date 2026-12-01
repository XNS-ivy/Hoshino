---
tags: [memory, frontend, components, chat]
aliases: [ChatMessageList]
updated: 2026-12-01
---

# `ChatMessageList`

> **Source Code**: [ChatMessageList.tsx](../../../../Hoshino-Frontend/src/components/chat/ChatMessageList.tsx) (46 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/chat/README|Chat Components MOC]]

## Role & Architectural Scope
Scrollable message history viewport inside [[Hoshino-Frontend/components/ChatConsoleModal|ChatConsoleModal]].

## Props & Behavior
- `ChatMessageListProps`: `{ messages: ChatMessage[]; isLoading: boolean; onReplyTo: (msg: ChatMessage) => void }`
- Scrolls to bottom anchor (`messagesEndRef`) on mount via `useEffect`.
- Handles loading and empty-chat placeholders, otherwise maps each message into [[Hoshino-Frontend/components/chat/ChatMessageBubble|ChatMessageBubble]].
