---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts`

**Source**: [groupHelper.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 499
- **Symbols**: 12

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ResolvedGroupTarget` | `interface` | [L13-L19](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L13-L19) | `export interface ResolvedGroupTarget {` |
| `ParticipantActionResult` | `interface` | [L21-L26](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L21-L26) | `export interface ParticipantActionResult {` |
| `getOrFetchGroupMetadata` | `function` | [L45-L115](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L45-L115) | Fetches group metadata with caching, per-socket in-flight deduplication, negative failure cooldown, and a bounded timeout so message processing cannot stall when WhatsApp group queries hang or error. |
| `resolveGroupSubject` | `function` | [L120-L131](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L120-L131) | Resolves group subject name if the JID is a group chat. |
| `refreshGroupCache` | `function` | [L136-L156](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L136-L156) | Force-refreshes cached metadata for a given group JID. |
| `parseToggleFlag` | `function` | [L162-L194](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L162-L194) | Parses on/off toggle intent from command trigger or first argument. Returns null when neither enable nor disable intent is supplied. |
| `extractInviteCode` | `function` | [L199-L208](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L199-L208) | Formats an invite token or URL into a raw WhatsApp invite code. |
| `extractTargetJidsFromContext` | `function` | [L213-L244](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L213-L244) | Collects one or more normalized user JIDs from mentions, phone arguments, or quoted message sender. |
| `resolveBotIdentities` | `function` | [L249-L260](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L249-L260) | Collects all normalized identities belonging to the active bot account. |
| `resolveGroupTarget` | `function` | [L265-L335](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L265-L335) | Resolves a single target user's identities and matching GroupParticipant record, refreshing metadata on cache miss. |
| `updateParticipantWithFallback` | `function` | [L340-L393](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L340-L393) | Executes groupParticipantsUpdate with automatic @lid / @s.whatsapp.net fallback retry. |
| `executeJoinRequestDecision` | `function` | [L398-L498](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L398-L498) | Shared handler for approving or rejecting pending group join requests. |
