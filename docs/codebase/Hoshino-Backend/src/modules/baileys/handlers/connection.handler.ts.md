---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts`

**Source**: [connection.handler.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 462
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ConnectionHandlerContext` | `interface` | [L13-L28](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L13-L28) | `export interface ConnectionHandlerContext {` |
| `requestPairingCode` | `function` | [L33-L90](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L33-L90) | Handles pairing code generation flow for unregistered credentials with a phone number. |
| `handleQrUpdate` | `function` | [L95-L140](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L95-L140) | Handles QR code generation update. |
| `handleConnectionClose` | `function` | [L145-L285](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L145-L285) | Handles closed connection, evaluating reconnect backoff vs logged out session cleanup. |
| `handleConnectionOpen` | `function` | [L290-L351](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L290-L351) | Handles successful connection opening. |
| `syncAgentOwnerLids` | `function` | [L357-L437](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L357-L437) | Automatically maps and synchronizes owner phone numbers to LIDs (and vice versa) using Baileys Signal Store & USync. |
| `handleConnectionUpdate` | `function` | [L442-L461](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L442-L461) | Main dispatcher for 'connection.update' events using clean guard clauses. |
