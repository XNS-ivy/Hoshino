---
tags: [memory, frontend, components, chat]
aliases: [QuotedPreviewBar, QuotedTarget]
updated: 2026-12-01
---

# `QuotedPreviewBar`

> **Source Code**: [QuotedPreviewBar.tsx](../../../../Hoshino-Frontend/src/components/chat/QuotedPreviewBar.tsx) (69 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/chat/README|Chat Components MOC]]

## Role & Architectural Scope
Displays a dismissible reply context bar directly above [[Hoshino-Frontend/components/chat/ChatInputFooter|ChatInputFooter]] when replying to a specific message.

## Exports
- `export interface QuotedTarget { id: string; senderName: string; text: string }`
- `export const QuotedPreviewBar: React.FC<QuotedPreviewBarProps>` (`{ quotedTarget: QuotedTarget | null; onCancelReply: () => void }`) — Returns `null` when `quotedTarget` is null; otherwise displays `"Replying to <senderName>"`, truncated text preview, and clear button.
