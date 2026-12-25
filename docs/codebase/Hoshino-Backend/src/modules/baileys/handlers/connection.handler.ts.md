---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-25
---

# `Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts`

**Source**: [connection.handler.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 558
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ConnectionHandlerContext` | `interface` | [L13-L28](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L13-L28) | `export interface ConnectionHandlerContext {` |
| `requestPairingCode` | `function` | [L33-L106](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L33-L106) | Handles pairing code generation flow for unregistered credentials with a phone number. |
| `handleQrUpdate` | `function` | [L111-L156](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L111-L156) | Handles QR code generation update. |
| `handleConnectionClose` | `function` | [L161-L350](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L161-L350) | Handles closed connection, evaluating reconnect backoff vs logged out session cleanup. |
| `handleConnectionOpen` | `function` | [L355-L416](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L355-L416) | Handles successful connection opening. |
| `syncAgentOwnerLids` | `function` | [L422-L533](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L422-L533) | Automatically maps and synchronizes owner phone numbers to LIDs (and vice versa) using Baileys Signal Store & USync. |
| `handleConnectionUpdate` | `function` | [L538-L557](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L538-L557) | Main dispatcher for 'connection.update' events using clean guard clauses. |
