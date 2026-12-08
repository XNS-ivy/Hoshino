---
tags: [memory, moc, backend, baileys]
aliases: [Baileys Module MOC, WhatsApp Engine MOC]
updated: 2026-12-09
---

# 🔌 Hoshino Backend - Baileys Module MOC

> [!NOTE]
> Map of Content for WhatsApp Web connectivity, multi-tenant PostgreSQL auth persistence, socket lifecycle management, event handlers, and payload helpers under `Hoshino-Backend/src/modules/baileys/`.
> Jump to directory: [src/modules/baileys](../../../../Hoshino-Backend/src/modules/baileys)

## 📑 Core Engine Files
- [[Hoshino-Backend/modules/baileys/types|Types (`types.ts`)]] — `AgentStatus`, `AgentSession`, `CreateAgentDTO`
- [[Hoshino-Backend/modules/baileys/auth|Auth State (`auth.ts`)]] — `ImprovedAuth`, `PostgresAuth`, `usePostgresAuthState`
- [[Hoshino-Backend/modules/baileys/socket|Socket Manager (`socket.ts`)]] — `SocketManager` singleton (`startSock`, `sendMessage`, `bootAllAgents`, media & avatar fetchers)

## 📁 Submodules
- **Handlers**: [[Hoshino-Backend/modules/baileys/handlers/README|Handlers MOC]] ([[Hoshino-Backend/modules/baileys/handlers|Summary Hub]])
  - [[Hoshino-Backend/modules/baileys/handlers/connection.handler|connection.handler.ts]]
  - [[Hoshino-Backend/modules/baileys/handlers/group.handler|group.handler.ts]]
  - [[Hoshino-Backend/modules/baileys/handlers/message.handler|message.handler.ts]]
- **Utilities**: [[Hoshino-Backend/modules/baileys/utils/README|Baileys Utils MOC]] ([[Hoshino-Backend/modules/baileys/utils|Summary Hub]])
  - [[Hoshino-Backend/modules/baileys/utils/albumHelper|albumHelper.ts]]
  - [[Hoshino-Backend/modules/baileys/utils/baileysLogger|baileysLogger.ts]]
  - [[Hoshino-Backend/modules/baileys/utils/groupHelper|groupHelper.ts]]
  - [[Hoshino-Backend/modules/baileys/utils/groupModeration|groupModeration.ts]]
  - [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|interactiveMessages.ts]]
  - [[Hoshino-Backend/modules/baileys/utils/messageParser|messageParser.ts]]
  - [[Hoshino-Backend/modules/baileys/utils/offlineBatchDrain|offlineBatchDrain.ts]]
  - [[Hoshino-Backend/modules/baileys/utils/progressMessage|progressMessage.ts]]
  - [[Hoshino-Backend/modules/baileys/utils/socketAutomations|socketAutomations.ts]]
  - [[Hoshino-Backend/modules/baileys/utils/soundSticker|soundSticker.ts]]
  - [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]]
  - [[Hoshino-Backend/modules/baileys/utils/viewOnceHelper|viewOnceHelper.ts]]
  - [[Hoshino-Backend/modules/baileys/utils/waVersion|waVersion.ts]]

## 🧭 Navigation
- **Parent MOC**: [[Hoshino-Backend/README|Hoshino Backend MOC]]
- **Upstream Orchestration**: [[Hoshino-Backend/index|Server Entry (`index.ts`)]], [[Hoshino-Backend/routes/agents|Agent Routes]]
