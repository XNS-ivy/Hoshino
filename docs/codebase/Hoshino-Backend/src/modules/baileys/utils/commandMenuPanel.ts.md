---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-31
---

# `Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts`

**Source**: [commandMenuPanel.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 591
- **Symbols**: 21

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `PanelUpdateMode` | `type` | [L17-L22](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L17-L22) | `export type PanelUpdateMode = "hybrid" \| "new"` |
| `AgentInteractionConfig` | `interface` | [L19-L22](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L19-L22) | `export interface AgentInteractionConfig {` |
| `CommandMenuSpec` | `interface` | [L24-L37](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L24-L37) | `export interface CommandMenuSpec {` |
| `CommandMenuResult` | `interface` | [L39-L43](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L39-L43) | `export interface CommandMenuResult {` |
| `TrackedPanelEntry` | `interface` | [L45-L52](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L45-L52) | `export interface TrackedPanelEntry {` |
| `PanelTrackerStore` | `interface` | [L54-L58](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L54-L58) | `export interface PanelTrackerStore {` |
| `PendingInteractiveAckEntry` | `interface` | [L60-L72](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L60-L72) | `export interface PendingInteractiveAckEntry {` |
| `PendingAckStore` | `interface` | [L74-L78](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L74-L78) | `export interface PendingAckStore {` |
| `CommandMenuDeps` | `interface` | [L80-L106](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L80-L106) | `export interface CommandMenuDeps {` |
| `buildPendingAckKey` | `function` | [L153-L155](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L153-L155) | Builds the cache key tracking a recently sent interactive panel awaiting WhatsApp server ACK. |
| `normalizePanelUpdateMode` | `function` | [L160-L162](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L160-L162) | Coerces persisted DB values cleanly into supported panel update modes. |
| `resolveAgentInteractionConfig` | `function` | [L167-L177](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L167-L177) | Reads per-agent interactive button and anti-clutter panel preferences from cache/PostgreSQL. |
| `extractPlainTextFromContent` | `function` | [L182-L209](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L182-L209) | Extracts editable plain text when content is a pure text payload (not media or interactive <biz>). |
| `truncateButtonLabel` | `function` | [L214-L218](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L214-L218) | Normalizes and truncates interactive button labels cleanly to keep WhatsApp mobile rendering compact. |
| `normalizePanelActorKey` | `function` | [L223-L230](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L223-L230) | Normalizes a participant JID so user-scoped panel tracking stays consistent across device tags. |
| `buildPanelCacheKey` | `function` | [L235-L241](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L235-L241) | Builds the deterministic cache key isolating panel sessions by agent, chat, flow, and user/chat scope. |
| `canEditPanelInPlace` | `function` | [L250-L255](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L250-L255) | Determines whether an existing tracked panel can be edited in-place via WhatsApp MESSAGE_EDIT. |
| `syncMessageEditToStore` | `function` | [L264-L296](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L264-L296) | `async function syncMessageEditToStore(` |
| `revokePreviousPanelSafely` | `function` | [L298-L340](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L298-L340) | `async function revokePreviousPanelSafely(` |
| `sendCommandMenu` | `function` | [L347-L350](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L347-L350) | Dispatches an interactive command menu with per-agent Legacy Text toggle, runtime fallback on send failure, and Hybrid Clean-Panel anti-clutter behavior (auto-deleting superseded bot interactive panels and editing text panels in-place within WhatsApp's 15-minu |
| `handleInteractiveSendNackFallback` | `function` | [L517-L524](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L517-L524) | Handles asynchronous WhatsApp server NACKs ('WAMessageStatus.ERROR', e.g. 479 'smax-invalid') arriving via 'messages.update' for recently dispatched interactive panels by automatically delivering 'legacyContent'. |
