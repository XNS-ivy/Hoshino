---
tags: [memory, frontend, components, chat]
aliases: [ChatInputFooter]
updated: 2026-12-09
---

# `ChatInputFooter`

> **Source Code**: [ChatInputFooter.tsx](../../../../Hoshino-Frontend/src/components/chat/ChatInputFooter.tsx)
> **Directory MOC**: [[Hoshino-Frontend/components/chat/README|Chat Components MOC]]

## Role & Architectural Scope
Provides the 9-mode outgoing WhatsApp message composer and inline message editing bar embedded in [[Hoshino-Frontend/components/ChatConsoleModal|ChatConsoleModal]].

## Props & Behavior
- `ChatInputFooterProps`: `{ isSending, quotedTarget, editingTarget?, onCancelReply, onCancelEdit?, onSendMessage, onEditMessage? }`
- Initializes editing state cleanly via React `key` prop (`editingTarget.id`) without `useEffect` `setState` cascades.
- **Supported Composer Modes (`ComposerMessageType`)**:
  - `text`, `image`, `video` (with `gifPlayback` toggle), `document`, `sticker` (optional `packname`/`publisher` EXIF), `audio` (with `ptt` Voice Note Ogg/Opus default + built-in `MediaRecorder` microphone capture), `poll` (dynamic 2–12 options + multi-select toggle), `location`, and `contact`.
- Supports both **Local File** (`FileReader.readAsDataURL`, 24 MB guard) and **External URL** (`http(s)://`) attachments via [[Hoshino-Frontend/components/chat/ChatAttachmentPanel|ChatAttachmentPanel]], using shared parsers from [[Hoshino-Frontend/components/chat/chatHelpers|chatHelpers]] and inline validation alerts.
- Embeds [[Hoshino-Frontend/components/chat/QuotedPreviewBar|QuotedPreviewBar]] for reply and edit context headers.
