---
tags: [memory, frontend, components, chat]
aliases: [ChatMessageBubble]
updated: 2026-12-01
---

# `ChatMessageBubble`

> **Source Code**: [ChatMessageBubble.tsx](../../../../Hoshino-Frontend/src/components/chat/ChatMessageBubble.tsx) (268 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/chat/README|Chat Components MOC]]

## Role & Architectural Scope
Renders an individual incoming/outgoing WhatsApp message bubble supporting rich content payloads, quoted message scroll-jumping, and hover reply triggers.

## Props & Internal Helpers
- `ChatMessageBubbleProps`: `{ msg: ChatMessage; onReplyTo: (msg: ChatMessage) => void }`
- `getContentText(content: unknown)`: Extracts `text` or `caption` from stringified JSON or object payloads.
- `getMediaField(content: unknown, field: string)`: Extracts media metadata fields safely from parsed message content.
- `getQuotedObj(content: unknown)`: Reads `{ id?, text?, participant? }` from `content.quoted`.
- `scrollToQuoted(quotedId: string)`: Locates `#msg-${quotedId}` in DOM, scrolls it smoothly into center view, and highlights its background for `1200ms`.
- Aligns outgoing messages (`msg.fromMe`) to `flex-end` and reveals hover Reply trigger calling `onReplyTo(msg)`.
