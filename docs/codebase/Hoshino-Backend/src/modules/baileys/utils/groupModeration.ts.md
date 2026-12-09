---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts`

**Source**: [groupModeration.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 333
- **Symbols**: 9

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `DEFAULT_TOXIC_WORDS` | `export` | [L19-L58](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L19-L58) | `export const DEFAULT_TOXIC_WORDS = [` |
| `escapeRegexLiteral` | `function` | [L56-L58](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L56-L58) | `function escapeRegexLiteral(text: string): string {` |
| `normalizeTextForWordFilter` | `function` | [L60-L63](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L60-L63) | `function normalizeTextForWordFilter(raw: string): {` |
| `buildToxicWordPattern` | `function` | [L70-L84](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L70-L84) | `function buildToxicWordPattern(word: string): RegExp {` |
| `containsToxicWord` | `function` | [L91-L114](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L91-L114) | Checks whether bounded message text contains any blocked toxic word using safe alphanumeric boundaries, collapsing zero-width characters and character elongation without substring false positives. Returns the first matched word or null when clean. |
| `GroupModerationParams` | `interface` | [L116-L123](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L116-L123) | `export interface GroupModerationParams {` |
| `extractMessageText` | `function` | [L128-L161](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L128-L161) | Unwraps nested ephemeral/viewonce/edited/associated/document containers and extracts visible text or caption. |
| `containsExternalLink` | `function` | [L166-L170](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L166-L170) | Checks whether bounded message text contains an external or WhatsApp invite URL. |
| `handleGroupModeration` | `function` | [L176-L178](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L176-L178) | Enforces per-group Anti-Link, Anti-Toxic word filter, and Anti-ViewOnce passive moderation rules. Group Admins, Bot Owners, and the bot's own outgoing messages ('fromMe') are exempt. |
