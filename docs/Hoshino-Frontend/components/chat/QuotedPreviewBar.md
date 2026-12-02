---
tags: [memory, frontend, components, chat]
aliases: [QuotedPreviewBar, QuotedTarget, EditingTarget]
updated: 2026-12-02
---

# `QuotedPreviewBar`

> **Source Code**: [QuotedPreviewBar.tsx](../../../../Hoshino-Frontend/src/components/chat/QuotedPreviewBar.tsx)
> **Directory MOC**: [[Hoshino-Frontend/components/chat/README|Chat Components MOC]]

## Role & Architectural Scope
Displays a dismissible Reply or Edit context banner directly above [[Hoshino-Frontend/components/chat/ChatInputFooter|ChatInputFooter]].

## Exports
- `export interface QuotedTarget { id: string; senderName: string; text: string }`
- `export interface EditingTarget { id: string; text: string }`
- `export const QuotedPreviewBar` (`{ quotedTarget, editingTarget?, onCancelReply, onCancelEdit? }`) — Shows Reply banner (`cyan`) or `"Editing message"` banner (`amber`) depending on active target.
