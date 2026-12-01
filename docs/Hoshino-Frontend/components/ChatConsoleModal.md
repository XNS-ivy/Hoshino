---
tags: [memory, frontend, components, chat, websocket, modal]
aliases: [ChatConsoleModal]
updated: 2026-12-01
---

# `ChatConsoleModal`

> **Source Code**: [ChatConsoleModal.tsx](../../../Hoshino-Frontend/src/components/ChatConsoleModal.tsx) (295 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/README|Components MOC]] · **Chat Subcomponents**: [[Hoshino-Frontend/components/chat/README|Chat MOC]]

## Role & Architectural Scope
Real-time multi-chat WhatsApp messaging console connected to [[Hoshino-Backend/routes/messages|/api/agents/:id/ws]], enabling live conversation viewing, incoming message synchronization, quoted replies, and outgoing message dispatch.

## Props & Exports
- `ChatConsoleModalProps`: `{ agent: Agent; onClose: () => void }`
- `export const ChatConsoleModal: React.FC<ChatConsoleModalProps>`

## Internal Helpers & Logic
- `getContentText(content: unknown)`: Extracts `text` or `caption` from stringified JSON or object message payloads.
- `fetchChats()`: Loads summary list from `GET /api/agents/:id/chats`.
- `fetchMessages(jid)`: Loads message history from `GET /api/agents/:id/chats/:jid/messages`.
- **WebSocket Subscription**: Connects to `${wsProtocol}//${wsHost}:3040/api/agents/${agent.agentId}/ws`, listens for `WSEvent` with `type === "message_new"`, refreshes chat summaries, and appends/upserts the message into the active conversation matched via `activeJidRef`.
- `handleReplyToMessage(msg)`: Populates `quotedTarget` for [[Hoshino-Frontend/components/chat/QuotedPreviewBar|QuotedPreviewBar]].
- `handleSendMessage(payload)`: Posts `{ ...payload, recipient: activeJid }` to `POST /api/agents/:id/messages`.
- Composes [[Hoshino-Frontend/components/chat/ChatSidebar|ChatSidebar]], [[Hoshino-Frontend/components/chat/ChatMessageList|ChatMessageList]], and [[Hoshino-Frontend/components/chat/ChatInputFooter|ChatInputFooter]].

## Error Handling
- Alerts user on send failure and logs fetch/WebSocket parse errors to `console.error`.
