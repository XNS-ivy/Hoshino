---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/services/wsManager.ts`

**Source**: [wsManager.ts](../../../../../Hoshino-Backend/src/services/wsManager.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 77
- **Symbols**: 6

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `WSEvent` | `interface` | [L1-L11](../../../../../Hoshino-Backend/src/services/wsManager.ts#L1-L11) | `export interface WSEvent {` |
| `WebSocketManager` | `class` | [L13-L74](../../../../../Hoshino-Backend/src/services/wsManager.ts#L13-L74) | `export class WebSocketManager {` |
| `WebSocketManager.constructor` | `method` | [L19-L19](../../../../../Hoshino-Backend/src/services/wsManager.ts#L19-L19) | `private constructor() {}` |
| `WebSocketManager.getInstance` | `method` | [L21-L26](../../../../../Hoshino-Backend/src/services/wsManager.ts#L21-L26) | `public static getInstance(): WebSocketManager {` |
| `WebSocketManager.subscribe` | `method` | [L31-L31](../../../../../Hoshino-Backend/src/services/wsManager.ts#L31-L31) | Subscribes a client WS connection to a specific agent's events. |
| `WebSocketManager.broadcast` | `method` | [L61-L73](../../../../../Hoshino-Backend/src/services/wsManager.ts#L61-L73) | Broadcasts an event to all subscribers of a specific agent. |
