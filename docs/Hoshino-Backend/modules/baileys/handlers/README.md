---
tags: [memory, moc, backend, baileys, handlers]
aliases: [Baileys Handlers MOC]
updated: 2026-12-01
---

# ⚡ Baileys Event Handlers MOC

> [!NOTE]
> Map of Content for WhatsApp socket event handlers under `Hoshino-Backend/src/modules/baileys/handlers/`.
> Jump to directory: [src/modules/baileys/handlers](../../../../../Hoshino-Backend/src/modules/baileys/handlers)

## 📑 Handler Modules
- [[Hoshino-Backend/modules/baileys/handlers/connection.handler|Connection Handler (`connection.handler.ts`)]] — QR generation, Pairing Code flow, HTTP 405 circuit breaker, exponential backoff reconnect, owner/blacklist LID synchronization.
- [[Hoshino-Backend/modules/baileys/handlers/message.handler|Message Handler (`message.handler.ts`)]] — Incoming `messages.upsert` normalization, PostgreSQL persistence, WebSocket broadcast, Analytics tracking, and async command trigger.
- [[Hoshino-Backend/modules/baileys/handlers/group.handler|Group Handler (`group.handler.ts`)]] — Group metadata cache refresh on `groups.update` and welcome/goodbye announcements on `group-participants.update`.

## 🧭 Navigation
- **Parent MOC**: [[Hoshino-Backend/modules/baileys/README|Baileys Module MOC]]
- **Summary Bridge**: [[Hoshino-Backend/modules/baileys/handlers|Handlers Overview]]
