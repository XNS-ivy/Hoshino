---
tags: [codebase-mirror, auto-generated, frontend-source]
updated: 2026-12-09
---

# `Hoshino-Frontend/src/components/chat/chatHelpers.ts`

**Source**: [chatHelpers.ts](../../../../../../Hoshino-Frontend/src/components/chat/chatHelpers.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Frontend Source
- **Lines**: 91
- **Symbols**: 9

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `QUICK_REACTIONS` | `export` | [L3-L11](../../../../../../Hoshino-Frontend/src/components/chat/chatHelpers.ts#L3-L11) | `export const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"]` |
| `ACCEPT_BY_MODE` | `export` | [L5-L11](../../../../../../Hoshino-Frontend/src/components/chat/chatHelpers.ts#L5-L11) | `export const ACCEPT_BY_MODE: Partial<Record<ComposerMessageType, string>> = {` |
| `parseContentObject` | `function` | [L14-L30](../../../../../../Hoshino-Frontend/src/components/chat/chatHelpers.ts#L14-L30) | Parses stringified or object message content safely into a plain dictionary. |
| `getContentText` | `function` | [L33-L44](../../../../../../Hoshino-Frontend/src/components/chat/chatHelpers.ts#L33-L44) | Extracts displayable body, caption, or poll/event name text from a message payload. |
| `getMediaField` | `function` | [L47-L50](../../../../../../Hoshino-Frontend/src/components/chat/chatHelpers.ts#L47-L50) | Extracts a string field from parsed message content metadata. |
| `getPollOptions` | `function` | [L53-L57](../../../../../../Hoshino-Frontend/src/components/chat/chatHelpers.ts#L53-L57) | Extracts non-empty poll option labels from a poll message payload. |
| `getQuotedObj` | `function` | [L60-L62](../../../../../../Hoshino-Frontend/src/components/chat/chatHelpers.ts#L60-L62) | Returns quoted reply context metadata if embedded in the message content. |
| `groupReactions` | `function` | [L71-L73](../../../../../../Hoshino-Frontend/src/components/chat/chatHelpers.ts#L71-L73) | Aggregates per-emoji reaction counts from a WhatsApp message reaction map. |
| `formatDuration` | `function` | [L86-L90](../../../../../../Hoshino-Frontend/src/components/chat/chatHelpers.ts#L86-L90) | Formats recording timer seconds into mm:ss display strings. |
