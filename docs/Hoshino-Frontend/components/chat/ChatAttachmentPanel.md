---
tags: [memory, frontend, components, chat]
aliases: [ChatAttachmentPanel]
updated: 2026-12-09
---

# `ChatAttachmentPanel`

> **Source Code**: [ChatAttachmentPanel.tsx](../../../../Hoshino-Frontend/src/components/chat/ChatAttachmentPanel.tsx)
> **Directory MOC**: [[Hoshino-Frontend/components/chat/README|Chat Components MOC]]

## Role & Architectural Scope
Extracted media upload/URL switcher, Web Audio API microphone recorder (`Ogg`/`WebM` PTT), document filename input, and sticker pack/publisher metadata panel embedded by [[Hoshino-Frontend/components/chat/ChatInputFooter|ChatInputFooter]].

## Exports
- `export interface AttachedFileState`
- `export const ChatAttachmentPanel: React.FC<ChatAttachmentPanelProps>`
