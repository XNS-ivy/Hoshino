---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/services/contextBuilder.ts`

**Source**: [contextBuilder.ts](../../../../../Hoshino-Backend/src/services/contextBuilder.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 1138
- **Symbols**: 11

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `setCachedGroupMetadata` | `function` | [L27-L37](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L27-L37) | Updates the shared group metadata cache used by CommandContext. |
| `invalidateCachedGroupMetadata` | `function` | [L42-L45](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L42-L45) | Invalidates cached group metadata for a specific group JID. |
| `syncGroupLidMappings` | `function` | [L50-L97](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L50-L97) | Extracts and persists any LID <-> PN pairs present in GroupMetadata into Baileys' LIDMappingStore. |
| `isParticipantAdmin` | `function` | [L102-L110](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L102-L110) | Checks whether a GroupParticipant entry has admin or superadmin privileges. |
| `getParticipantIdentities` | `function` | [L115-L126](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L115-L126) | Extracts all candidate normalized JIDs for a group participant ('id', 'lid', 'phoneNumber'). |
| `findGroupParticipants` | `function` | [L131-L155](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L131-L155) | Finds all matching participants in a group's participant list against a set of candidate user JIDs/LIDs. |
| `findGroupParticipant` | `function` | [L161-L168](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L161-L168) | Finds a matching participant in a group's participant list against a set of candidate user JIDs/LIDs. Prefers a participant entry with admin privileges if multiple entries match. |
| `extractSenderIdentities` | `function` | [L173-L180](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L173-L180) | Extracts direct sender, canonical senderJid, and all immediate sender identities from a raw WAMessage. |
| `resolveUserIdentities` | `function` | [L239-L368](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L239-L368) | Resolves all known identities (both '@lid' and '@s.whatsapp.net') for a user using GroupMetadata participants and Baileys Signal LID mapping store. |
| `detectMessageType` | `function` | [L370-L389](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L370-L389) | `export function detectMessageType(m: unknown): MessageKind {` |
| `buildCommandContext` | `function` | [L391-L1137](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L391-L1137) | `export function buildCommandContext(` |
