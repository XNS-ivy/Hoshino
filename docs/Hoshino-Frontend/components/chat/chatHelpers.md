---
tags: [memory, frontend, components, chat]
aliases: [chatHelpers]
updated: 2026-12-09
---

# `chatHelpers`

> **Source Code**: [chatHelpers.ts](../../../../Hoshino-Frontend/src/components/chat/chatHelpers.ts)
> **Directory MOC**: [[Hoshino-Frontend/components/chat/README|Chat Components MOC]]

## Role & Architectural Scope
Shared pure helper functions and composer constants extracted from [[Hoshino-Frontend/components/ChatConsoleModal|ChatConsoleModal]], [[Hoshino-Frontend/components/chat/ChatMessageBubble|ChatMessageBubble]], and [[Hoshino-Frontend/components/chat/ChatAttachmentPanel|ChatAttachmentPanel]] so `.tsx` modules stay free of non-component exports under Oxlint.

## Exports
- Constants: `QUICK_REACTIONS`, `ACCEPT_BY_MODE`
- Functions: `parseContentObject`, `getContentText`, `getMediaField`, `getPollOptions`, `getQuotedObj`, `groupReactions`, `formatDuration`
