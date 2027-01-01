---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/modules/baileys/utils/aiMessageSplitter.ts`

**Source**: [aiMessageSplitter.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/aiMessageSplitter.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 237
- **Symbols**: 3

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `SplitBubbleOptions` | `interface` | [L30-L33](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/aiMessageSplitter.ts#L30-L33) | `export interface SplitBubbleOptions {` |
| `splitAiReplyIntoBubbles` | `function` | [L40-L87](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/aiMessageSplitter.ts#L40-L87) | Splits an AI reply into human-like WhatsApp message bubbles safely. Protects fenced code blocks, bullet lists, ellipsis ('...'), abbreviations, decimals, and URLs. Prefers explicit '\|\|\|' delimiters emitted by the model. |
| `splitSafeSentences` | `function` | [L89-L100](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/aiMessageSplitter.ts#L89-L100) | `function splitSafeSentences(text: string): string[] {` |
