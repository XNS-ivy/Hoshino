---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/services/contextBuilder.ts`

**Source**: [contextBuilder.ts](../../../../../Hoshino-Backend/src/services/contextBuilder.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 1146
- **Symbols**: 11

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `setCachedGroupMetadata` | `function` | [L28-L38](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L28-L38) | Updates the shared group metadata cache used by CommandContext. |
| `invalidateCachedGroupMetadata` | `function` | [L43-L46](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L43-L46) | Invalidates cached group metadata for a specific group JID. |
| `syncGroupLidMappings` | `function` | [L51-L98](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L51-L98) | Extracts and persists any LID <-> PN pairs present in GroupMetadata into Baileys' LIDMappingStore. |
| `isParticipantAdmin` | `function` | [L103-L111](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L103-L111) | Checks whether a GroupParticipant entry has admin or superadmin privileges. |
| `getParticipantIdentities` | `function` | [L116-L127](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L116-L127) | Extracts all candidate normalized JIDs for a group participant ('id', 'lid', 'phoneNumber'). |
| `findGroupParticipants` | `function` | [L132-L156](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L132-L156) | Finds all matching participants in a group's participant list against a set of candidate user JIDs/LIDs. |
| `findGroupParticipant` | `function` | [L162-L169](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L162-L169) | Finds a matching participant in a group's participant list against a set of candidate user JIDs/LIDs. Prefers a participant entry with admin privileges if multiple entries match. |
| `extractSenderIdentities` | `function` | [L174-L181](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L174-L181) | Extracts direct sender, canonical senderJid, and all immediate sender identities from a raw WAMessage. |
| `resolveUserIdentities` | `function` | [L240-L369](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L240-L369) | Resolves all known identities (both '@lid' and '@s.whatsapp.net') for a user using GroupMetadata participants and Baileys Signal LID mapping store. |
| `detectMessageType` | `function` | [L371-L390](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L371-L390) | `export function detectMessageType(m: unknown): MessageKind {` |
| `buildCommandContext` | `function` | [L392-L1145](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L392-L1145) | `export function buildCommandContext(` |
