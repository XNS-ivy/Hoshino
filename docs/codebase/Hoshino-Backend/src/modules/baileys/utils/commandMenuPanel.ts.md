---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts`

**Source**: [commandMenuPanel.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 589
- **Symbols**: 21

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `PanelUpdateMode` | `type` | [L16-L21](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L16-L21) | `export type PanelUpdateMode = "hybrid" \| "new"` |
| `AgentInteractionConfig` | `interface` | [L18-L21](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L18-L21) | `export interface AgentInteractionConfig {` |
| `CommandMenuSpec` | `interface` | [L23-L36](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L23-L36) | `export interface CommandMenuSpec {` |
| `CommandMenuResult` | `interface` | [L38-L42](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L38-L42) | `export interface CommandMenuResult {` |
| `TrackedPanelEntry` | `interface` | [L44-L51](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L44-L51) | `export interface TrackedPanelEntry {` |
| `PanelTrackerStore` | `interface` | [L53-L57](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L53-L57) | `export interface PanelTrackerStore {` |
| `PendingInteractiveAckEntry` | `interface` | [L59-L71](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L59-L71) | `export interface PendingInteractiveAckEntry {` |
| `PendingAckStore` | `interface` | [L73-L77](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L73-L77) | `export interface PendingAckStore {` |
| `CommandMenuDeps` | `interface` | [L79-L105](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L79-L105) | `export interface CommandMenuDeps {` |
| `buildPendingAckKey` | `function` | [L152-L154](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L152-L154) | Builds the cache key tracking a recently sent interactive panel awaiting WhatsApp server ACK. |
| `normalizePanelUpdateMode` | `function` | [L159-L161](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L159-L161) | Coerces persisted DB values cleanly into supported panel update modes. |
| `resolveAgentInteractionConfig` | `function` | [L166-L176](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L166-L176) | Reads per-agent interactive button and anti-clutter panel preferences from cache/PostgreSQL. |
| `extractPlainTextFromContent` | `function` | [L181-L208](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L181-L208) | Extracts editable plain text when content is a pure text payload (not media or interactive <biz>). |
| `truncateButtonLabel` | `function` | [L213-L217](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L213-L217) | Normalizes and truncates interactive button labels cleanly to keep WhatsApp mobile rendering compact. |
| `normalizePanelActorKey` | `function` | [L222-L229](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L222-L229) | Normalizes a participant JID so user-scoped panel tracking stays consistent across device tags. |
| `buildPanelCacheKey` | `function` | [L234-L240](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L234-L240) | Builds the deterministic cache key isolating panel sessions by agent, chat, flow, and user/chat scope. |
| `canEditPanelInPlace` | `function` | [L249-L254](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L249-L254) | Determines whether an existing tracked panel can be edited in-place via WhatsApp MESSAGE_EDIT. |
| `syncMessageEditToStore` | `function` | [L263-L295](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L263-L295) | `async function syncMessageEditToStore(` |
| `revokePreviousPanelSafely` | `function` | [L297-L338](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L297-L338) | `async function revokePreviousPanelSafely(` |
| `sendCommandMenu` | `function` | [L345-L348](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L345-L348) | Dispatches an interactive command menu with per-agent Legacy Text toggle, runtime fallback on send failure, and Hybrid Clean-Panel anti-clutter behavior (auto-deleting superseded bot interactive panels and editing text panels in-place within WhatsApp's 15-minu |
| `handleInteractiveSendNackFallback` | `function` | [L515-L522](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L515-L522) | Handles asynchronous WhatsApp server NACKs ('WAMessageStatus.ERROR', e.g. 479 'smax-invalid') arriving via 'messages.update' for recently dispatched interactive panels by automatically delivering 'legacyContent'. |
