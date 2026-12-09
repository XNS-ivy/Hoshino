---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/modules/baileys/utils/messageParser.ts`

**Source**: [messageParser.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/messageParser.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 480
- **Symbols**: 3

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `parseIncomingMessage` | `function` | [L12-L15](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/messageParser.ts#L12-L15) | Parses an incoming Baileys proto.IMessage object into a normalized MessageType and contentData payload using guard clauses. |
| `extractQuotedContext` | `function` | [L223-L265](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/messageParser.ts#L223-L265) | Extracts quoted message context info if the message is replying to another message. |
| `parseOutgoingContent` | `function` | [L270-L273](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/messageParser.ts#L270-L273) | Parses outgoing message content in sendMessage into normalized MessageType and contentData payload. |
