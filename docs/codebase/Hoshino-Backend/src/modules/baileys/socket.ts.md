---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/modules/baileys/socket.ts`

**Source**: [socket.ts](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 833
- **Symbols**: 18

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `groupCache` | `export` | [L60-L60](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L60-L60) | `export const groupCache = new NodeCache({ stdTTL: 5 * 60, useClones: false })` |
| `messageStore` | `export` | [L62-L80](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L62-L80) | `export const messageStore = new Map<string, WAMessage>()` |
| `isExpectedUnavailableMediaError` | `function` | [L64-L80](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L64-L80) | `export function isExpectedUnavailableMediaError(err: unknown): boolean {` |
| `findStoredMessage` | `function` | [L85-L105](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L85-L105) | Resolves a cached WAMessage by exact composite key or suffix match against ':${msgId}'. |
| `SocketManager` | `class` | [L107-L830](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L107-L830) | `export class SocketManager {` |
| `SocketManager.constructor` | `method` | [L123-L123](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L123-L123) | `private constructor() {}` |
| `SocketManager.getInstance` | `method` | [L125-L130](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L125-L130) | `public static getInstance(): SocketManager {` |
| `SocketManager.initDatabase` | `method` | [L135-L139](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L135-L139) | Ensures database schema and tables are initialized once. |
| `SocketManager.getBaileysVersion` | `method` | [L144-L146](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L144-L146) | Resolves the latest live WhatsApp Web version via multi-source cascade with DB persistence. |
| `SocketManager.sanitizeAgentId` | `method` | [L151-L153](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L151-L153) | Sanitizes agent ID to prevent path or key conflicts. |
| `SocketManager.closeAuthState` | `method` | [L158-L163](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L158-L163) | Flushes and detaches any tracked PostgresAuth handle for the given agent. |
| `SocketManager.getSock` | `method` | [L599-L601](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L599-L601) | Returns active WASocket instance for given agentName if connected. |
| `SocketManager.getAgentSession` | `method` | [L606-L608](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L606-L608) | Returns the AgentSession state for given agentName. |
| `SocketManager.getAllAgentSessions` | `method` | [L613-L615](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L613-L615) | Returns all active agent session states. |
| `SocketManager.stopSock` | `method` | [L620-L663](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L620-L663) | Stops and disconnects a socket instance gracefully. |
| `SocketManager.shutdownAll` | `method` | [L685-L708](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L685-L708) | Gracefully stops all active sockets and flushes every PostgresAuth session prior to process exit so Signal ratchets and creds remain durable in DB. |
| `SocketManager.bootAllAgents` | `method` | [L713-L743](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L713-L743) | Boots and reconnects all active agent sessions found in database upon server startup. |
| `SocketManager.deleteAgent` | `method` | [L748-L764](../../../../../../Hoshino-Backend/src/modules/baileys/socket.ts#L748-L764) | Completely deletes an agent session, clearing DB auth keys and agent metadata. |
