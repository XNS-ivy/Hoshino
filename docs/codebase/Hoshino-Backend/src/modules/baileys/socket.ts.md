---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/socket.ts`

**Source**: [socket.ts](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 786
- **Symbols**: 17

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `groupCache` | `export` | [L54-L54](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L54-L54) | `export const groupCache = new NodeCache({ stdTTL: 5 * 60, useClones: false })` |
| `messageStore` | `export` | [L56-L77](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L56-L77) | `export const messageStore = new Map<string, WAMessage>()` |
| `findStoredMessage` | `function` | [L61-L77](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L61-L77) | Resolves a cached WAMessage by exact composite key or suffix match against ':${msgId}'. |
| `SocketManager` | `class` | [L79-L783](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L79-L783) | `export class SocketManager {` |
| `SocketManager.constructor` | `method` | [L95-L95](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L95-L95) | `private constructor() {}` |
| `SocketManager.getInstance` | `method` | [L97-L102](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L97-L102) | `public static getInstance(): SocketManager {` |
| `SocketManager.initDatabase` | `method` | [L107-L111](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L107-L111) | Ensures database schema and tables are initialized once. |
| `SocketManager.getBaileysVersion` | `method` | [L116-L118](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L116-L118) | Resolves the latest live WhatsApp Web version via multi-source cascade with DB persistence. |
| `SocketManager.sanitizeAgentId` | `method` | [L123-L125](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L123-L125) | Sanitizes agent ID to prevent path or key conflicts. |
| `SocketManager.closeAuthState` | `method` | [L130-L135](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L130-L135) | Flushes and detaches any tracked PostgresAuth handle for the given agent. |
| `SocketManager.getSock` | `method` | [L553-L555](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L553-L555) | Returns active WASocket instance for given agentName if connected. |
| `SocketManager.getAgentSession` | `method` | [L560-L562](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L560-L562) | Returns the AgentSession state for given agentName. |
| `SocketManager.getAllAgentSessions` | `method` | [L567-L569](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L567-L569) | Returns all active agent session states. |
| `SocketManager.stopSock` | `method` | [L574-L617](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L574-L617) | Stops and disconnects a socket instance gracefully. |
| `SocketManager.shutdownAll` | `method` | [L639-L662](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L639-L662) | Gracefully stops all active sockets and flushes every PostgresAuth session prior to process exit so Signal ratchets and creds remain durable in DB. |
| `SocketManager.bootAllAgents` | `method` | [L667-L697](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L667-L697) | Boots and reconnects all active agent sessions found in database upon server startup. |
| `SocketManager.deleteAgent` | `method` | [L702-L718](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L702-L718) | Completely deletes an agent session, clearing DB auth keys and agent metadata. |
