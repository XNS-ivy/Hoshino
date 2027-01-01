---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/modules/baileys/utils/aiMentionTrigger.ts`

**Source**: [aiMentionTrigger.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/aiMentionTrigger.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 587
- **Symbols**: 9

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `PassiveAiTriggerReason` | `type` | [L27-L30](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/aiMentionTrigger.ts#L27-L30) | `export type PassiveAiTriggerReason =` |
| `stripBotMentions` | `function` | [L52-L65](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/aiMentionTrigger.ts#L52-L65) | Strips @bot mention tokens (PN or LID digits) from message text before RAG and LLM calls. |
| `extractStoredMessageText` | `function` | [L70-L75](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/aiMentionTrigger.ts#L70-L75) | Extracts concise plain text from a stored PostgreSQL 'MessageRecord'. |
| `formatRelativeTime` | `function` | [L77-L86](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/aiMentionTrigger.ts#L77-L86) | `function formatRelativeTime(date: Date, nowMs = Date.now()): string {` |
| `isLikelyInteractiveNumericReply` | `function` | [L92-L99](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/aiMentionTrigger.ts#L92-L99) | Checks whether a message looks like a short numeric reply to an interactive MomoTalk / quiz prompt so passive AI does not hijack active mini-games. |
| `detectPassiveAiTrigger` | `function` | [L104-L110](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/aiMentionTrigger.ts#L104-L110) | Determines if an incoming non-command message should trigger Full-Throttle Hoshino AI. |
| `buildFullThrottleTelemetry` | `function` | [L186-L289](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/aiMentionTrigger.ts#L186-L289) | `async function buildFullThrottleTelemetry(` |
| `buildQuotedChainBlock` | `function` | [L291-L321](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/aiMentionTrigger.ts#L291-L321) | `function buildQuotedChainBlock(` |
| `maybeHandlePassiveAiMention` | `function` | [L327-L339](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/aiMentionTrigger.ts#L327-L339) | Handles non-command Full-Throttle Hoshino AI mentions & replies when enabled at both the agent level and (for groups) the group settings level. |
