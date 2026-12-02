---
tags: [memory, frontend, components, chat, websocket, modal]
aliases: [ChatConsoleModal]
updated: 2026-12-02
---

# `ChatConsoleModal`

> **Source Code**: [ChatConsoleModal.tsx](../../../Hoshino-Frontend/src/components/ChatConsoleModal.tsx)
> **Directory MOC**: [[Hoshino-Frontend/components/README|Components MOC]] · **Chat Subcomponents**: [[Hoshino-Frontend/components/chat/README|Chat MOC]]

## Role & Architectural Scope
Real-time WhatsApp Web Console modal connected to [[Hoshino-Backend/routes/messages|/api/agents/:id/ws]] and centralized REST helpers in [[Hoshino-Frontend/services/api|api.ts]], providing 9-type message composition, reply/edit/react/delete/pin message actions, and `sock.chatModify` thread controls (Pin, Archive, Mute 8h/7d, Unmute, Mark Read/Unread).

## Props & Exports
- `ChatConsoleModalProps`: `{ agent: Agent; onClose: () => void }`
- `export const ChatConsoleModal: React.FC<ChatConsoleModalProps>`

## Internal Helpers & Logic
- `sortChatsList(list)`: Orders pinned chats first, then sorts descending by `lastMessageAt`.
- `fetchChats()` / `fetchMessages(jid)`: Uses `fetchAgentChats` and `fetchChatMessages`.
- **WebSocket Subscription**: Connects to `/api/agents/:agentId/ws`, handling `"message_new"`, `"message_update"` (live reaction/edit/delete/pin bubble updates), and `"chat_update"` (live archive/pin/mute/unread updates).
- **Message Actions**: `handleReplyToMessage`, `handleStartEdit`, `handleEditMessage`, `handleReactTo`, `handleDeleteMessage` (with confirmation), and `handleTogglePinMessage`.
- **Thread Actions**: `handleChatModify` dispatches `modifyAgentChat` from the active chat header toolbar.
- Composes [[Hoshino-Frontend/components/chat/ChatSidebar|ChatSidebar]], [[Hoshino-Frontend/components/chat/ChatMessageList|ChatMessageList]], and [[Hoshino-Frontend/components/chat/ChatInputFooter|ChatInputFooter]].
