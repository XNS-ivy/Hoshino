---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/utils/offlineBatchDrain.ts`

**Source**: [offlineBatchDrain.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/offlineBatchDrain.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 218
- **Symbols**: 3

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `OfflineBatchDrainOptions` | `interface` | [L10-L16](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/offlineBatchDrain.ts#L10-L16) | `export interface OfflineBatchDrainOptions {` |
| `OfflineBatchSocket` | `interface` | [L18-L24](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/offlineBatchDrain.ts#L18-L24) | `export interface OfflineBatchSocket {` |
| `attachOfflineBatchDrainer` | `function` | [L35-L38](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/offlineBatchDrain.ts#L35-L38) | Attaches an offline_batch continuation drainer to a Baileys socket. Baileys v7.0.x only sends a single '<ib><offline_batch count="100"/></ib>' on 'CB:ib,,offline_preview', which stalls WhatsApp catch-up delivery and triggers the 30s 'Buffer timeout reached, au |
