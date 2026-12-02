---
tags: [memory, frontend, components, chat, moc]
aliases: [Frontend Chat Components MOC]
updated: 2026-12-02
---

# 💬 Frontend Chat Console Components (`src/components/chat/`)

> **Source Directory**: [Hoshino-Frontend/src/components/chat](../../../../Hoshino-Frontend/src/components/chat/)
> **Parent Index**: [[Hoshino-Frontend/components/README|Components MOC]] · **Console Host**: [[Hoshino-Frontend/components/ChatConsoleModal|ChatConsoleModal]]

| File | Responsibility | Memory Note | Source |
| :--- | :--- | :--- | :--- |
| `ChatSidebar.tsx` | Conversation list sidebar with Inbox/Archived tabs & phone JID launcher | [[Hoshino-Frontend/components/chat/ChatSidebar\|ChatSidebar]] | [ChatSidebar.tsx](../../../../Hoshino-Frontend/src/components/chat/ChatSidebar.tsx) |
| `ChatItem.tsx` | Single chat row with avatar fallback, Pin/Mute/Archive badges & unread pill | [[Hoshino-Frontend/components/chat/ChatItem\|ChatItem]] | [ChatItem.tsx](../../../../Hoshino-Frontend/src/components/chat/ChatItem.tsx) |
| `ChatMessageList.tsx` | Scrollable history container forwarding message action handlers | [[Hoshino-Frontend/components/chat/ChatMessageList\|ChatMessageList]] | [ChatMessageList.tsx](../../../../Hoshino-Frontend/src/components/chat/ChatMessageList.tsx) |
| `ChatMessageBubble.tsx` | Bubble renderer with media players, reactions, edit/delete/pin hover bar & reply jump | [[Hoshino-Frontend/components/chat/ChatMessageBubble\|ChatMessageBubble]] | [ChatMessageBubble.tsx](../../../../Hoshino-Frontend/src/components/chat/ChatMessageBubble.tsx) |
| `QuotedPreviewBar.tsx` | Dismissible Reply and Edit context banner above composer | [[Hoshino-Frontend/components/chat/QuotedPreviewBar\|QuotedPreviewBar]] | [QuotedPreviewBar.tsx](../../../../Hoshino-Frontend/src/components/chat/QuotedPreviewBar.tsx) |
| `ChatInputFooter.tsx` | Full 9-mode composer (`text`, `image`, `video`, `document`, `sticker`, `audio`/mic, `poll`, `location`, `contact`) & inline Edit bar | [[Hoshino-Frontend/components/chat/ChatInputFooter\|ChatInputFooter]] | [ChatInputFooter.tsx](../../../../Hoshino-Frontend/src/components/chat/ChatInputFooter.tsx) |
