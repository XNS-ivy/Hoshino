---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-31
---

# `Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts`

**Source**: [antiDelete.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 521
- **Symbols**: 18

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `pruneExpiredKeys` | `function` | [L35-L47](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts#L35-L47) | `function pruneExpiredKeys(store: Map<string, number>, now: number): void {` |
| `makeBotDeleteKey` | `function` | [L49-L51](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts#L49-L51) | `function makeBotDeleteKey(agentId: string, messageId: string): string {` |
| `makeHandledRevokeKey` | `function` | [L53-L59](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts#L53-L59) | `function makeHandledRevokeKey(` |
| `markBotInitiatedDelete` | `function` | [L65-L76](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts#L65-L76) | Records a message ID deleted intentionally by the bot (moderation, auto-delete, panel revoke, 'del' command, or Web Console delete) so Anti-Delete ignores its own revoke echo. |
| `consumeBotInitiatedDelete` | `function` | [L81-L91](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts#L81-L91) | Consumes a bot-initiated delete marker if present and unexpired. |
| `claimRevokeProcessing` | `function` | [L93-L107](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts#L93-L107) | `function claimRevokeProcessing(` |
| `clearAntiDeleteCachesForTest` | `function` | [L112-L115](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts#L112-L115) | Clears in-memory Anti-Delete tracking caches (intended for unit tests). |
| `AntiDeleteEventParams` | `interface` | [L117-L123](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts#L117-L123) | `export interface AntiDeleteEventParams {` |
| `AntiDeleteDependencies` | `interface` | [L125-L132](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts#L125-L132) | `export interface AntiDeleteDependencies {` |
| `formatLocationText` | `function` | [L134-L148](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts#L134-L148) | `function formatLocationText(content: Record<string, unknown>): string {` |
| `formatContactText` | `function` | [L150-L154](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts#L150-L154) | `function formatContactText(content: Record<string, unknown>): string {` |
| `formatRecoverableText` | `function` | [L156-L191](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts#L156-L191) | `function formatRecoverableText(` |
| `isMediaType` | `function` | [L193-L195](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts#L193-L195) | `function isMediaType(messageType: MessageType): boolean {` |
| `buildSenderDisplay` | `function` | [L197-L201](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts#L197-L201) | `function buildSenderDisplay(` |
| `buildMediaWarningText` | `function` | [L219-L244](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts#L219-L244) | `function buildMediaWarningText(` |
| `defaultDownloadMedia` | `function` | [L246-L277](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts#L246-L277) | `async function defaultDownloadMedia(` |
| `tryResendCachedMedia` | `function` | [L279-L288](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts#L279-L288) | `async function tryResendCachedMedia(params: {` |
| `handleAntiDeleteEvent` | `function` | [L391-L393](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/antiDelete.ts#L391-L393) | Hybrid Anti-Delete handler: - Recovers text/location/contact/poll/event payloads directly from PostgreSQL (restart-safe). - For media messages, re-sends from RAM 'messageStore' when available, otherwise falls back to a concise warning notice containing sender, |
