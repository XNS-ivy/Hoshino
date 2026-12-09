---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts`

**Source**: [commandMenuPanel.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 433
- **Symbols**: 17

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `PanelUpdateMode` | `type` | [L10-L15](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L10-L15) | `export type PanelUpdateMode = "hybrid" \| "new"` |
| `AgentInteractionConfig` | `interface` | [L12-L15](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L12-L15) | `export interface AgentInteractionConfig {` |
| `CommandMenuSpec` | `interface` | [L17-L30](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L17-L30) | `export interface CommandMenuSpec {` |
| `CommandMenuResult` | `interface` | [L32-L36](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L32-L36) | `export interface CommandMenuResult {` |
| `TrackedPanelEntry` | `interface` | [L38-L45](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L38-L45) | `export interface TrackedPanelEntry {` |
| `PanelTrackerStore` | `interface` | [L47-L50](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L47-L50) | `export interface PanelTrackerStore {` |
| `CommandMenuDeps` | `interface` | [L52-L77](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L52-L77) | `export interface CommandMenuDeps {` |
| `normalizePanelUpdateMode` | `function` | [L99-L101](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L99-L101) | Coerces persisted DB values cleanly into supported panel update modes. |
| `resolveAgentInteractionConfig` | `function` | [L106-L116](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L106-L116) | Reads per-agent interactive button and anti-clutter panel preferences from cache/PostgreSQL. |
| `extractPlainTextFromContent` | `function` | [L121-L148](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L121-L148) | Extracts editable plain text when content is a pure text payload (not media or interactive <biz>). |
| `truncateButtonLabel` | `function` | [L153-L157](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L153-L157) | Normalizes and truncates interactive button labels cleanly to keep WhatsApp mobile rendering compact. |
| `normalizePanelActorKey` | `function` | [L162-L169](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L162-L169) | Normalizes a participant JID so user-scoped panel tracking stays consistent across device tags. |
| `buildPanelCacheKey` | `function` | [L174-L180](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L174-L180) | Builds the deterministic cache key isolating panel sessions by agent, chat, flow, and user/chat scope. |
| `canEditPanelInPlace` | `function` | [L189-L194](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L189-L194) | Determines whether an existing tracked panel can be edited in-place via WhatsApp MESSAGE_EDIT. |
| `syncMessageEditToStore` | `function` | [L203-L235](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L203-L235) | `async function syncMessageEditToStore(` |
| `revokePreviousPanelSafely` | `function` | [L237-L278](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L237-L278) | `async function revokePreviousPanelSafely(` |
| `sendCommandMenu` | `function` | [L285-L288](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts#L285-L288) | Dispatches an interactive command menu with per-agent Legacy Text toggle, runtime fallback on send failure, and Hybrid Clean-Panel anti-clutter behavior (auto-deleting superseded bot interactive panels and editing text panels in-place within WhatsApp's 15-minu |
