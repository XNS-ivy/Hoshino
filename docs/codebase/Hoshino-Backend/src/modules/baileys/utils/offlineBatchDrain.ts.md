---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/utils/offlineBatchDrain.ts`

**Source**: [offlineBatchDrain.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/offlineBatchDrain.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 242
- **Symbols**: 4

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `OfflineBatchDrainOptions` | `interface` | [L10-L16](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/offlineBatchDrain.ts#L10-L16) | `export interface OfflineBatchDrainOptions {` |
| `OfflineBatchWs` | `interface` | [L18-L40](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/offlineBatchDrain.ts#L18-L40) | `export interface OfflineBatchWs {` |
| `OfflineBatchSocket` | `interface` | [L42-L48](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/offlineBatchDrain.ts#L42-L48) | `export interface OfflineBatchSocket {` |
| `attachOfflineBatchDrainer` | `function` | [L59-L62](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/offlineBatchDrain.ts#L59-L62) | Attaches an offline_batch continuation drainer to a Baileys socket. Baileys v7.0.x only sends a single '<ib><offline_batch count="100"/></ib>' on 'CB:ib,,offline_preview', which stalls WhatsApp catch-up delivery and triggers the 30s 'Buffer timeout reached, au |
