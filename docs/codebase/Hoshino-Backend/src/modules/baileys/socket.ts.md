---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/socket.ts`

**Source**: [socket.ts](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 801
- **Symbols**: 17

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `groupCache` | `export` | [L55-L55](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L55-L55) | `export const groupCache = new NodeCache({ stdTTL: 5 * 60, useClones: false })` |
| `messageStore` | `export` | [L57-L78](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L57-L78) | `export const messageStore = new Map<string, WAMessage>()` |
| `findStoredMessage` | `function` | [L62-L78](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L62-L78) | Resolves a cached WAMessage by exact composite key or suffix match against ':${msgId}'. |
| `SocketManager` | `class` | [L80-L798](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L80-L798) | `export class SocketManager {` |
| `SocketManager.constructor` | `method` | [L96-L96](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L96-L96) | `private constructor() {}` |
| `SocketManager.getInstance` | `method` | [L98-L103](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L98-L103) | `public static getInstance(): SocketManager {` |
| `SocketManager.initDatabase` | `method` | [L108-L112](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L108-L112) | Ensures database schema and tables are initialized once. |
| `SocketManager.getBaileysVersion` | `method` | [L117-L119](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L117-L119) | Resolves the latest live WhatsApp Web version via multi-source cascade with DB persistence. |
| `SocketManager.sanitizeAgentId` | `method` | [L124-L126](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L124-L126) | Sanitizes agent ID to prevent path or key conflicts. |
| `SocketManager.closeAuthState` | `method` | [L131-L136](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L131-L136) | Flushes and detaches any tracked PostgresAuth handle for the given agent. |
| `SocketManager.getSock` | `method` | [L568-L570](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L568-L570) | Returns active WASocket instance for given agentName if connected. |
| `SocketManager.getAgentSession` | `method` | [L575-L577](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L575-L577) | Returns the AgentSession state for given agentName. |
| `SocketManager.getAllAgentSessions` | `method` | [L582-L584](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L582-L584) | Returns all active agent session states. |
| `SocketManager.stopSock` | `method` | [L589-L632](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L589-L632) | Stops and disconnects a socket instance gracefully. |
| `SocketManager.shutdownAll` | `method` | [L654-L677](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L654-L677) | Gracefully stops all active sockets and flushes every PostgresAuth session prior to process exit so Signal ratchets and creds remain durable in DB. |
| `SocketManager.bootAllAgents` | `method` | [L682-L712](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L682-L712) | Boots and reconnects all active agent sessions found in database upon server startup. |
| `SocketManager.deleteAgent` | `method` | [L717-L733](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L717-L733) | Completely deletes an agent session, clearing DB auth keys and agent metadata. |
