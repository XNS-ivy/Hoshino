---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts`

**Source**: [groupModeration.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 261
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `DEFAULT_TOXIC_WORDS` | `export` | [L11-L50](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L11-L50) | `export const DEFAULT_TOXIC_WORDS = [` |
| `escapeRegexLiteral` | `function` | [L48-L50](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L48-L50) | `function escapeRegexLiteral(text: string): string {` |
| `containsToxicWord` | `function` | [L56-L81](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L56-L81) | Checks whether bounded message text contains any blocked toxic word using safe alphanumeric boundaries. Returns the first matched word or null when clean. |
| `GroupModerationParams` | `interface` | [L83-L90](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L83-L90) | `export interface GroupModerationParams {` |
| `extractMessageText` | `function` | [L95-L120](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L95-L120) | Unwraps nested ephemeral/viewonce/document containers and extracts visible message text or caption. |
| `containsExternalLink` | `function` | [L125-L129](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L125-L129) | Checks whether bounded message text contains an external or WhatsApp invite URL. |
| `handleGroupModeration` | `function` | [L134-L136](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts#L134-L136) | Enforces per-group Anti-Link, Anti-Toxic word filter, and Anti-ViewOnce passive moderation rules. |
