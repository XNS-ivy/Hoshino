---
tags: [memory, backend, handlers, baileys, index]
aliases: [Baileys Handlers Overview]
updated: 2026-12-01
---

# ⚡ Baileys Event Handlers Overview (`handlers/`)

> [!NOTE]
> Summary hub bridging the individual per-file handler notes under [[Hoshino-Backend/modules/baileys/handlers/README|Baileys Handlers MOC]].
> Source directory: [Hoshino-Backend/src/modules/baileys/handlers](../../../../Hoshino-Backend/src/modules/baileys/handlers)

## 📑 Dedicated Handler Notes
- [[Hoshino-Backend/modules/baileys/handlers/connection.handler|connection.handler.ts]] — QR / Pairing Code, HTTP 405 circuit breaker (`MAX_CONSECUTIVE_405_ATTEMPTS = 5`), exponential backoff, logged-out cleanup, `syncAgentOwnerLids()`.
- [[Hoshino-Backend/modules/baileys/handlers/message.handler|message.handler.ts]] — `handleMessagesUpsert()` parsing, `messageStore` caching, DB persistence, WebSocket broadcast, `analytics.track()`, and async command execution.
- [[Hoshino-Backend/modules/baileys/handlers/group.handler|group.handler.ts]] — `handleGroupsUpdate()` cache refresh & `handleGroupParticipantsUpdate()` welcome/goodbye automation + join/leave analytics.
