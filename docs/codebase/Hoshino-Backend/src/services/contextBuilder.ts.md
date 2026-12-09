---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/services/contextBuilder.ts`

**Source**: [contextBuilder.ts](../../../../../Hoshino-Backend/src/services/contextBuilder.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 1115
- **Symbols**: 11

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `setCachedGroupMetadata` | `function` | [L23-L33](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L23-L33) | Updates the shared group metadata cache used by CommandContext. |
| `invalidateCachedGroupMetadata` | `function` | [L38-L41](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L38-L41) | Invalidates cached group metadata for a specific group JID. |
| `syncGroupLidMappings` | `function` | [L46-L93](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L46-L93) | Extracts and persists any LID <-> PN pairs present in GroupMetadata into Baileys' LIDMappingStore. |
| `isParticipantAdmin` | `function` | [L98-L106](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L98-L106) | Checks whether a GroupParticipant entry has admin or superadmin privileges. |
| `getParticipantIdentities` | `function` | [L111-L122](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L111-L122) | Extracts all candidate normalized JIDs for a group participant ('id', 'lid', 'phoneNumber'). |
| `findGroupParticipants` | `function` | [L127-L151](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L127-L151) | Finds all matching participants in a group's participant list against a set of candidate user JIDs/LIDs. |
| `findGroupParticipant` | `function` | [L157-L164](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L157-L164) | Finds a matching participant in a group's participant list against a set of candidate user JIDs/LIDs. Prefers a participant entry with admin privileges if multiple entries match. |
| `extractSenderIdentities` | `function` | [L169-L176](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L169-L176) | Extracts direct sender, canonical senderJid, and all immediate sender identities from a raw WAMessage. |
| `resolveUserIdentities` | `function` | [L235-L364](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L235-L364) | Resolves all known identities (both '@lid' and '@s.whatsapp.net') for a user using GroupMetadata participants and Baileys Signal LID mapping store. |
| `detectMessageType` | `function` | [L366-L376](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L366-L376) | `export function detectMessageType(m: unknown): MessageKind {` |
| `buildCommandContext` | `function` | [L378-L1114](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L378-L1114) | `export function buildCommandContext(` |
