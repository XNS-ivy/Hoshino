---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-31
---

# `Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts`

**Source**: [connection.handler.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 549
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ConnectionHandlerContext` | `interface` | [L14-L29](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L14-L29) | `export interface ConnectionHandlerContext {` |
| `requestPairingCode` | `function` | [L34-L107](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L34-L107) | Handles pairing code generation flow for unregistered credentials with a phone number. |
| `handleQrUpdate` | `function` | [L112-L157](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L112-L157) | Handles QR code generation update. |
| `handleConnectionClose` | `function` | [L162-L351](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L162-L351) | Handles closed connection, evaluating reconnect backoff vs logged out session cleanup. |
| `handleConnectionOpen` | `function` | [L356-L417](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L356-L417) | Handles successful connection opening. |
| `syncAgentOwnerLids` | `function` | [L423-L524](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L423-L524) | Automatically maps and synchronizes owner phone numbers to LIDs (and vice versa) using Baileys Signal Store & USync. |
| `handleConnectionUpdate` | `function` | [L529-L548](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts#L529-L548) | Main dispatcher for 'connection.update' events using clean guard clauses. |
