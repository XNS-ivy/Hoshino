---
tags: [memory, frontend, components, chat, local-llm]
aliases: [ChatUnreadSummaryCard]
updated: 2026-12-11
---

# ✨ `ChatUnreadSummaryCard.tsx`

> **Source Code**: [ChatUnreadSummaryCard.tsx](../../../../Hoshino-Frontend/src/components/chat/ChatUnreadSummaryCard.tsx)
> **Parent Directory**: [[Hoshino-Frontend/components/chat/README|Chat Components MOC]] · **Host**: [[Hoshino-Frontend/components/ChatConsoleModal|ChatConsoleModal]]

## Architectural Role
Inline Sharp Parallelogram digest card displayed above `ChatMessageList` inside `ChatConsoleModal` when the user invokes **Summarize**, rendering loading feedback, retryable local-LLM errors, summary prose, `keyTopics` tags, `actionItems` checklist, and privacy notice (`127.0.0.1:8081`).
