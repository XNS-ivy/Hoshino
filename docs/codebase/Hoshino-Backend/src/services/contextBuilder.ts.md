---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-31
---

# `Hoshino-Backend/src/services/contextBuilder.ts`

**Source**: [contextBuilder.ts](../../../../../Hoshino-Backend/src/services/contextBuilder.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 1270
- **Symbols**: 14

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `setCachedGroupMetadata` | `function` | [L28-L38](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L28-L38) | Updates the shared group metadata cache used by CommandContext. |
| `LidPnLookup` | `interface` | [L40-L43](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L40-L43) | `export interface LidPnLookup {` |
| `withTimeout` | `function` | [L49-L65](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L49-L65) | Bounds an async lookup (e.g. Baileys USync or groupMetadata) with a hard timeout and clears the timer on completion so hung network calls never stall commands. |
| `isConsistentLidPnPair` | `function` | [L71-L90](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L71-L90) | Verifies that a PN <-> LID pair is mutually consistent in Baileys' lidMapping store. Requires both forward (PN -> LID) and reverse (LID -> PN) lookups to confirm the exact same pair. |
| `invalidateCachedGroupMetadata` | `function` | [L95-L98](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L95-L98) | Invalidates cached group metadata for a specific group JID. |
| `syncGroupLidMappings` | `function` | [L103-L150](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L103-L150) | Extracts and persists any LID <-> PN pairs present in GroupMetadata into Baileys' LIDMappingStore. |
| `isParticipantAdmin` | `function` | [L155-L163](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L155-L163) | Checks whether a GroupParticipant entry has admin or superadmin privileges. |
| `getParticipantIdentities` | `function` | [L168-L179](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L168-L179) | Extracts all candidate normalized JIDs for a group participant ('id', 'lid', 'phoneNumber'). |
| `findGroupParticipants` | `function` | [L184-L208](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L184-L208) | Finds all matching participants in a group's participant list against a set of candidate user JIDs/LIDs. |
| `findGroupParticipant` | `function` | [L214-L221](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L214-L221) | Finds a matching participant in a group's participant list against a set of candidate user JIDs/LIDs. Prefers a participant entry with admin privileges if multiple entries match. |
| `extractSenderIdentities` | `function` | [L226-L233](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L226-L233) | Extracts direct sender, canonical senderJid, and all immediate sender identities from a raw WAMessage. |
| `resolveUserIdentities` | `function` | [L307-L491](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L307-L491) | Resolves all known identities (both '@lid' and '@s.whatsapp.net') for a user using GroupMetadata participants and Baileys Signal LID mapping store. |
| `detectMessageType` | `function` | [L493-L512](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L493-L512) | `export function detectMessageType(m: unknown): MessageKind {` |
| `buildCommandContext` | `function` | [L514-L1269](../../../../../Hoshino-Backend/src/services/contextBuilder.ts#L514-L1269) | `export function buildCommandContext(` |
