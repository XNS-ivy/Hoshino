---
tags: [memory, frontend, components, chat]
aliases: [ChatMessageBubble]
updated: 2026-12-02
---

# `ChatMessageBubble`

> **Source Code**: [ChatMessageBubble.tsx](../../../../Hoshino-Frontend/src/components/chat/ChatMessageBubble.tsx)
> **Directory MOC**: [[Hoshino-Frontend/components/chat/README|Chat Components MOC]]

## Role & Architectural Scope
Renders an individual incoming/outgoing WhatsApp message bubble with inline media playback, grouped emoji reaction pills, quote scroll-jumping, deleted/edited/pinned status markers, and hover action controls.

## Props & Behavior
- `ChatMessageBubbleProps`: `{ msg, onReplyTo, onReactTo?, onStartEdit?, onDeleteMessage?, onTogglePin? }`
- Uses [[Hoshino-Frontend/services/api|getMessageMediaUrl(agentId, id, jid)]] to render `<img>`, `<video controls>`, `<audio controls>`, and sticker previews with graceful error fallback.
- Displays hover action bar (`React` quick-emoji popover `👍 ❤️ 😂 😮 😢 🙏` + `Clear`, `Reply`, `Pin`/`Unpin`, plus owner-only `Edit` and `Delete`).
- Groups `content.reactions` into clickable reaction badges below the bubble and shows `"This message was deleted"` when `content.deleted === true`.
