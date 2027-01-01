---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts`

**Source**: [groupModeration.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 301
- **Symbols**: 9

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `DEFAULT_TOXIC_WORDS` | `export` | [L16-L55](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L16-L55) | `export const DEFAULT_TOXIC_WORDS = [` |
| `escapeRegexLiteral` | `function` | [L53-L55](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L53-L55) | `function escapeRegexLiteral(text: string): string {` |
| `normalizeTextForWordFilter` | `function` | [L57-L60](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L57-L60) | `function normalizeTextForWordFilter(raw: string): {` |
| `buildToxicWordPattern` | `function` | [L67-L81](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L67-L81) | `function buildToxicWordPattern(word: string): RegExp {` |
| `containsToxicWord` | `function` | [L88-L111](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L88-L111) | Checks whether bounded message text contains any blocked toxic word using safe alphanumeric boundaries, collapsing zero-width characters and character elongation without substring false positives. Returns the first matched word or null when clean. |
| `GroupModerationParams` | `interface` | [L113-L120](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L113-L120) | `export interface GroupModerationParams {` |
| `extractMessageText` | `function` | [L125-L158](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L125-L158) | Unwraps nested ephemeral/viewonce/edited/associated/document containers and extracts visible text or caption. |
| `containsExternalLink` | `function` | [L163-L167](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L163-L167) | Checks whether bounded message text contains an external or WhatsApp invite URL. |
| `handleGroupModeration` | `function` | [L173-L175](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L173-L175) | Enforces per-group Anti-Link and Anti-Toxic passive moderation rules. Group Admins, Bot Owners, and the bot's own outgoing messages ('fromMe') are exempt. |
