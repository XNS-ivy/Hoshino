---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts`

**Source**: [groupModeration.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 350
- **Symbols**: 12

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `DEFAULT_TOXIC_WORDS` | `export` | [L16-L55](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L16-L55) | `export const DEFAULT_TOXIC_WORDS = [` |
| `escapeRegexLiteral` | `function` | [L53-L55](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L53-L55) | `function escapeRegexLiteral(text: string): string {` |
| `stripInvisibleAndCompatibility` | `function` | [L77-L83](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L77-L83) | `function stripInvisibleAndCompatibility(raw: string): string {` |
| `foldLeetspeak` | `function` | [L85-L87](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L85-L87) | `function foldLeetspeak(text: string): string {` |
| `collapseSingleCharRuns` | `function` | [L89-L93](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L89-L93) | `function collapseSingleCharRuns(text: string): string {` |
| `normalizeTextForWordFilter` | `function` | [L95-L113](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L95-L113) | `function normalizeTextForWordFilter(raw: string): string[] {` |
| `buildToxicWordPattern` | `function` | [L115-L129](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L115-L129) | `function buildToxicWordPattern(word: string): RegExp {` |
| `containsToxicWord` | `function` | [L136-L159](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L136-L159) | Checks whether bounded message text contains any blocked toxic word using safe alphanumeric boundaries, collapsing zero-width characters and character elongation without substring false positives. Returns the first matched word or null when clean. |
| `GroupModerationParams` | `interface` | [L161-L168](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L161-L168) | `export interface GroupModerationParams {` |
| `extractMessageText` | `function` | [L173-L206](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L173-L206) | Unwraps nested ephemeral/viewonce/edited/associated/document containers and extracts visible text or caption. |
| `containsExternalLink` | `function` | [L211-L216](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L211-L216) | Checks whether bounded message text contains an external or WhatsApp invite URL. |
| `handleGroupModeration` | `function` | [L222-L224](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L222-L224) | Enforces per-group Anti-Link and Anti-Toxic passive moderation rules. Group Admins, Bot Owners, and the bot's own outgoing messages ('fromMe') are exempt. |
