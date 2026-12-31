---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-31
---

# `Hoshino-Backend/src/modules/baileys/socket.ts`

**Source**: [socket.ts](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 848
- **Symbols**: 18

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `groupCache` | `export` | [L61-L61](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L61-L61) | `export const groupCache = new NodeCache({ stdTTL: 5 * 60, useClones: false })` |
| `messageStore` | `export` | [L63-L81](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L63-L81) | `export const messageStore = new Map<string, WAMessage>()` |
| `isExpectedUnavailableMediaError` | `function` | [L65-L81](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L65-L81) | `export function isExpectedUnavailableMediaError(err: unknown): boolean {` |
| `findStoredMessage` | `function` | [L86-L106](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L86-L106) | Resolves a cached WAMessage by exact composite key or suffix match against ':${msgId}'. |
| `SocketManager` | `class` | [L108-L845](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L108-L845) | `export class SocketManager {` |
| `SocketManager.constructor` | `method` | [L124-L124](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L124-L124) | `private constructor() {}` |
| `SocketManager.getInstance` | `method` | [L126-L131](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L126-L131) | `public static getInstance(): SocketManager {` |
| `SocketManager.initDatabase` | `method` | [L136-L140](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L136-L140) | Ensures database schema and tables are initialized once. |
| `SocketManager.getBaileysVersion` | `method` | [L145-L147](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L145-L147) | Resolves the latest live WhatsApp Web version via multi-source cascade with DB persistence. |
| `SocketManager.sanitizeAgentId` | `method` | [L152-L154](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L152-L154) | Sanitizes agent ID to prevent path or key conflicts. |
| `SocketManager.closeAuthState` | `method` | [L159-L164](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L159-L164) | Flushes and detaches any tracked PostgresAuth handle for the given agent. |
| `SocketManager.getSock` | `method` | [L614-L616](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L614-L616) | Returns active WASocket instance for given agentName if connected. |
| `SocketManager.getAgentSession` | `method` | [L621-L623](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L621-L623) | Returns the AgentSession state for given agentName. |
| `SocketManager.getAllAgentSessions` | `method` | [L628-L630](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L628-L630) | Returns all active agent session states. |
| `SocketManager.stopSock` | `method` | [L635-L678](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L635-L678) | Stops and disconnects a socket instance gracefully. |
| `SocketManager.shutdownAll` | `method` | [L700-L723](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L700-L723) | Gracefully stops all active sockets and flushes every PostgresAuth session prior to process exit so Signal ratchets and creds remain durable in DB. |
| `SocketManager.bootAllAgents` | `method` | [L728-L758](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L728-L758) | Boots and reconnects all active agent sessions found in database upon server startup. |
| `SocketManager.deleteAgent` | `method` | [L763-L779](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L763-L779) | Completely deletes an agent session, clearing DB auth keys and agent metadata. |
