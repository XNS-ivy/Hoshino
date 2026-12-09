---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/modules/baileys/socket.ts`

**Source**: [socket.ts](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 811
- **Symbols**: 17

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `groupCache` | `export` | [L57-L57](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L57-L57) | `export const groupCache = new NodeCache({ stdTTL: 5 * 60, useClones: false })` |
| `messageStore` | `export` | [L59-L84](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L59-L84) | `export const messageStore = new Map<string, WAMessage>()` |
| `findStoredMessage` | `function` | [L64-L84](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L64-L84) | Resolves a cached WAMessage by exact composite key or suffix match against ':${msgId}'. |
| `SocketManager` | `class` | [L86-L808](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L86-L808) | `export class SocketManager {` |
| `SocketManager.constructor` | `method` | [L102-L102](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L102-L102) | `private constructor() {}` |
| `SocketManager.getInstance` | `method` | [L104-L109](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L104-L109) | `public static getInstance(): SocketManager {` |
| `SocketManager.initDatabase` | `method` | [L114-L118](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L114-L118) | Ensures database schema and tables are initialized once. |
| `SocketManager.getBaileysVersion` | `method` | [L123-L125](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L123-L125) | Resolves the latest live WhatsApp Web version via multi-source cascade with DB persistence. |
| `SocketManager.sanitizeAgentId` | `method` | [L130-L132](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L130-L132) | Sanitizes agent ID to prevent path or key conflicts. |
| `SocketManager.closeAuthState` | `method` | [L137-L142](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L137-L142) | Flushes and detaches any tracked PostgresAuth handle for the given agent. |
| `SocketManager.getSock` | `method` | [L578-L580](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L578-L580) | Returns active WASocket instance for given agentName if connected. |
| `SocketManager.getAgentSession` | `method` | [L585-L587](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L585-L587) | Returns the AgentSession state for given agentName. |
| `SocketManager.getAllAgentSessions` | `method` | [L592-L594](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L592-L594) | Returns all active agent session states. |
| `SocketManager.stopSock` | `method` | [L599-L642](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L599-L642) | Stops and disconnects a socket instance gracefully. |
| `SocketManager.shutdownAll` | `method` | [L664-L687](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L664-L687) | Gracefully stops all active sockets and flushes every PostgresAuth session prior to process exit so Signal ratchets and creds remain durable in DB. |
| `SocketManager.bootAllAgents` | `method` | [L692-L722](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L692-L722) | Boots and reconnects all active agent sessions found in database upon server startup. |
| `SocketManager.deleteAgent` | `method` | [L727-L743](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L727-L743) | Completely deletes an agent session, clearing DB auth keys and agent metadata. |
