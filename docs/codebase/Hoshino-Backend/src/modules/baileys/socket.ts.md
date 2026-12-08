---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/socket.ts`

**Source**: [socket.ts](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 650
- **Symbols**: 15

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `groupCache` | `export` | [L54-L54](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L54-L54) | `export const groupCache = new NodeCache({ stdTTL: 5 * 60, useClones: false })` |
| `messageStore` | `export` | [L56-L77](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L56-L77) | `export const messageStore = new Map<string, WAMessage>()` |
| `findStoredMessage` | `function` | [L61-L77](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L61-L77) | Resolves a cached WAMessage by exact composite key or suffix match against ':${msgId}'. |
| `SocketManager` | `class` | [L79-L647](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L79-L647) | `export class SocketManager {` |
| `SocketManager.constructor` | `method` | [L87-L87](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L87-L87) | `private constructor() {}` |
| `SocketManager.getInstance` | `method` | [L89-L94](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L89-L94) | `public static getInstance(): SocketManager {` |
| `SocketManager.initDatabase` | `method` | [L99-L103](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L99-L103) | Ensures database schema and tables are initialized once. |
| `SocketManager.getBaileysVersion` | `method` | [L108-L110](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L108-L110) | Resolves the latest live WhatsApp Web version via multi-source cascade with DB persistence. |
| `SocketManager.sanitizeAgentId` | `method` | [L115-L117](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L115-L117) | Sanitizes agent ID to prevent path or key conflicts. |
| `SocketManager.getSock` | `method` | [L448-L450](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L448-L450) | Returns active WASocket instance for given agentName if connected. |
| `SocketManager.getAgentSession` | `method` | [L455-L457](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L455-L457) | Returns the AgentSession state for given agentName. |
| `SocketManager.getAllAgentSessions` | `method` | [L462-L464](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L462-L464) | Returns all active agent session states. |
| `SocketManager.stopSock` | `method` | [L469-L510](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L469-L510) | Stops and disconnects a socket instance gracefully. |
| `SocketManager.bootAllAgents` | `method` | [L531-L561](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L531-L561) | Boots and reconnects all active agent sessions found in database upon server startup. |
| `SocketManager.deleteAgent` | `method` | [L566-L582](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L566-L582) | Completely deletes an agent session, clearing DB auth keys and agent metadata. |
