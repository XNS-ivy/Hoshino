---
tags: [memory, frontend, components, chat]
aliases: [ChatMessageList]
updated: 2026-12-02
---

# `ChatMessageList`

> **Source Code**: [ChatMessageList.tsx](../../../../Hoshino-Frontend/src/components/chat/ChatMessageList.tsx)
> **Directory MOC**: [[Hoshino-Frontend/components/chat/README|Chat Components MOC]]

## Role & Architectural Scope
Scrollable message history viewport inside [[Hoshino-Frontend/components/ChatConsoleModal|ChatConsoleModal]].

## Props & Behavior
- `ChatMessageListProps`: `{ messages, isLoading, onReplyTo, onReactTo?, onStartEdit?, onDeleteMessage?, onTogglePin? }`
- Scrolls smoothly to bottom anchor (`messagesEndRef`) whenever `messages.length` updates (`count > 0`) and passes message-level callbacks into each [[Hoshino-Frontend/components/chat/ChatMessageBubble|ChatMessageBubble]].
