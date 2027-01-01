---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts`

**Source**: [groupHelper.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 523
- **Symbols**: 12

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ResolvedGroupTarget` | `interface` | [L14-L20](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L14-L20) | `export interface ResolvedGroupTarget {` |
| `ParticipantActionResult` | `interface` | [L22-L27](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L22-L27) | `export interface ParticipantActionResult {` |
| `getOrFetchGroupMetadata` | `function` | [L46-L116](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L46-L116) | Fetches group metadata with caching, per-socket in-flight deduplication, negative failure cooldown, and a bounded timeout so message processing cannot stall when WhatsApp group queries hang or error. |
| `resolveGroupSubject` | `function` | [L121-L132](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L121-L132) | Resolves group subject name if the JID is a group chat. |
| `refreshGroupCache` | `function` | [L137-L157](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L137-L157) | Force-refreshes cached metadata for a given group JID. |
| `parseToggleFlag` | `function` | [L163-L195](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L163-L195) | Parses on/off toggle intent from command trigger or first argument. Returns null when neither enable nor disable intent is supplied. |
| `extractInviteCode` | `function` | [L200-L209](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L200-L209) | Formats an invite token or URL into a raw WhatsApp invite code. |
| `extractTargetJidsFromContext` | `function` | [L214-L250](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L214-L250) | Collects one or more normalized user JIDs from mentions, phone arguments, or quoted message sender. |
| `resolveBotIdentities` | `function` | [L255-L266](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L255-L266) | Collects all normalized identities belonging to the active bot account. |
| `resolveGroupTarget` | `function` | [L271-L359](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L271-L359) | Resolves a single target user's identities and matching GroupParticipant record, refreshing metadata on cache miss. |
| `updateParticipantWithFallback` | `function` | [L364-L417](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L364-L417) | Executes groupParticipantsUpdate with automatic @lid / @s.whatsapp.net fallback retry. |
| `executeJoinRequestDecision` | `function` | [L422-L522](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts#L422-L522) | Shared handler for approving or rejecting pending group join requests. |
