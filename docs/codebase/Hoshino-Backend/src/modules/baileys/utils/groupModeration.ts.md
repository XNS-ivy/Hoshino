---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts`

**Source**: [groupModeration.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 298
- **Symbols**: 9

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `DEFAULT_TOXIC_WORDS` | `export` | [L15-L54](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L15-L54) | `export const DEFAULT_TOXIC_WORDS = [` |
| `escapeRegexLiteral` | `function` | [L52-L54](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L52-L54) | `function escapeRegexLiteral(text: string): string {` |
| `normalizeTextForWordFilter` | `function` | [L56-L59](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L56-L59) | `function normalizeTextForWordFilter(raw: string): {` |
| `buildToxicWordPattern` | `function` | [L66-L80](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L66-L80) | `function buildToxicWordPattern(word: string): RegExp {` |
| `containsToxicWord` | `function` | [L87-L110](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L87-L110) | Checks whether bounded message text contains any blocked toxic word using safe alphanumeric boundaries, collapsing zero-width characters and character elongation without substring false positives. Returns the first matched word or null when clean. |
| `GroupModerationParams` | `interface` | [L112-L119](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L112-L119) | `export interface GroupModerationParams {` |
| `extractMessageText` | `function` | [L124-L157](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L124-L157) | Unwraps nested ephemeral/viewonce/edited/associated/document containers and extracts visible text or caption. |
| `containsExternalLink` | `function` | [L162-L166](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L162-L166) | Checks whether bounded message text contains an external or WhatsApp invite URL. |
| `handleGroupModeration` | `function` | [L172-L174](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L172-L174) | Enforces per-group Anti-Link and Anti-Toxic passive moderation rules. Group Admins, Bot Owners, and the bot's own outgoing messages ('fromMe') are exempt. |
