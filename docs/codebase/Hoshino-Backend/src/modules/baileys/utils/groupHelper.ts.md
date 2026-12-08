---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts`

**Source**: [groupHelper.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 440
- **Symbols**: 12

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ResolvedGroupTarget` | `interface` | [L13-L19](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L13-L19) | `export interface ResolvedGroupTarget {` |
| `ParticipantActionResult` | `interface` | [L21-L26](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L21-L26) | `export interface ParticipantActionResult {` |
| `getOrFetchGroupMetadata` | `function` | [L31-L56](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L31-L56) | Fetches group metadata from cache or socket fallback. |
| `resolveGroupSubject` | `function` | [L61-L72](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L61-L72) | Resolves group subject name if the JID is a group chat. |
| `refreshGroupCache` | `function` | [L77-L97](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L77-L97) | Force-refreshes cached metadata for a given group JID. |
| `parseToggleFlag` | `function` | [L103-L135](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L103-L135) | Parses on/off toggle intent from command trigger or first argument. Returns null when neither enable nor disable intent is supplied. |
| `extractInviteCode` | `function` | [L140-L149](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L140-L149) | Formats an invite token or URL into a raw WhatsApp invite code. |
| `extractTargetJidsFromContext` | `function` | [L154-L185](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L154-L185) | Collects one or more normalized user JIDs from mentions, phone arguments, or quoted message sender. |
| `resolveBotIdentities` | `function` | [L190-L201](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L190-L201) | Collects all normalized identities belonging to the active bot account. |
| `resolveGroupTarget` | `function` | [L206-L276](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L206-L276) | Resolves a single target user's identities and matching GroupParticipant record, refreshing metadata on cache miss. |
| `updateParticipantWithFallback` | `function` | [L281-L334](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L281-L334) | Executes groupParticipantsUpdate with automatic @lid / @s.whatsapp.net fallback retry. |
| `executeJoinRequestDecision` | `function` | [L339-L439](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L339-L439) | Shared handler for approving or rejecting pending group join requests. |
