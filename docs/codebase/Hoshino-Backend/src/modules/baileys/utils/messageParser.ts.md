---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/utils/messageParser.ts`

**Source**: [messageParser.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/messageParser.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 392
- **Symbols**: 3

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `parseIncomingMessage` | `function` | [L11-L14](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/messageParser.ts#L11-L14) | Parses an incoming Baileys proto.IMessage object into a normalized MessageType and contentData payload using guard clauses. |
| `extractQuotedContext` | `function` | [L188-L230](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/messageParser.ts#L188-L230) | Extracts quoted message context info if the message is replying to another message. |
| `parseOutgoingContent` | `function` | [L235-L238](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/messageParser.ts#L235-L238) | Parses outgoing message content in sendMessage into normalized MessageType and contentData payload. |
