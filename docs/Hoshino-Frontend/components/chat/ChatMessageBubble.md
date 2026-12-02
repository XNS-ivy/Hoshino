---
tags: [memory, frontend, components, chat]
aliases: [ChatMessageBubble]
updated: 2026-12-02
---

# `ChatMessageBubble`

> **Source Code**: [ChatMessageBubble.tsx](../../../../Hoshino-Frontend/src/components/chat/ChatMessageBubble.tsx) (339 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/chat/README|Chat Components MOC]]

## Role & Architectural Scope
Renders an individual incoming/outgoing WhatsApp message bubble supporting rich content payloads (`text`, `image`, `video`, `audio`, `sticker`, `document`, `location`, `contact`, `poll`, `event`, `reaction`, `other`), edited message badges, quoted message scroll-jumping, and hover reply triggers.

## Props & Internal Helpers
- `ChatMessageBubbleProps`: `{ msg: ChatMessage; onReplyTo: (msg: ChatMessage) => void }`
- `parseContentObject(content: unknown)`: Normalizes stringified JSON or object message payloads into a flat record.
- `getContentText(content: unknown)`: Extracts `text`, `caption`, or `name` from parsed message payloads.
- `getMediaField(content: unknown, field: string)`: Extracts media metadata fields safely from parsed message content.
- `getPollOptions(content: unknown)`: Extracts poll option strings cleanly for `"poll"` bubbles.
- `getQuotedObj(content: unknown)`: Reads `{ id?, text?, participant? }` from `content.quoted`.
- `scrollToQuoted(quotedId: string)`: Locates `#msg-${quotedId}` in DOM, scrolls it smoothly into center view, and highlights its background for `1200ms`.
- Renders `poll` option rows (`BarChart2`), `event` detail cards (`Calendar`), `reaction`, `other` system fallback labels (e.g., native media albums and pinned message notices), and an `Edited ·` timestamp prefix when `edited: true`.
- Aligns outgoing messages (`msg.fromMe`) to `flex-end` and reveals hover Reply trigger calling `onReplyTo(msg)`.
