---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts`

**Source**: [connection.handler.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 526
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ConnectionHandlerContext` | `interface` | [L13-L28](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L13-L28) | `export interface ConnectionHandlerContext {` |
| `requestPairingCode` | `function` | [L33-L106](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L33-L106) | Handles pairing code generation flow for unregistered credentials with a phone number. |
| `handleQrUpdate` | `function` | [L111-L156](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L111-L156) | Handles QR code generation update. |
| `handleConnectionClose` | `function` | [L161-L349](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L161-L349) | Handles closed connection, evaluating reconnect backoff vs logged out session cleanup. |
| `handleConnectionOpen` | `function` | [L354-L415](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L354-L415) | Handles successful connection opening. |
| `syncAgentOwnerLids` | `function` | [L421-L501](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L421-L501) | Automatically maps and synchronizes owner phone numbers to LIDs (and vice versa) using Baileys Signal Store & USync. |
| `handleConnectionUpdate` | `function` | [L506-L525](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L506-L525) | Main dispatcher for 'connection.update' events using clean guard clauses. |
