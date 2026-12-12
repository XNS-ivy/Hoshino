---
tags: [memory, moc, backend, routes]
aliases: [Routes MOC, API Endpoints MOC]
updated: 2026-12-04
---

# 🚪 Hoshino Backend - API Routes MOC

> [!NOTE]
> Map of Content for ElysiaJS REST & WebSocket plugins mounted in [[Hoshino-Backend/index|src/index.ts]].
> Jump to directory: [src/routes](../../../Hoshino-Backend/src/routes)

## 📑 Route Plugins
- [[Hoshino-Backend/routes/agents|Agents & Settings Routes (`agents.ts`)]] — `/api/agents` (sessions, owners, blacklists, autodeletes, global/group command toggles, groups, Sensei profiles, Eleph conversion, Blue Archive economy, general settings)
- [[Hoshino-Backend/routes/messages|Messaging & WebSocket Routes (`messages.ts`)]] — `/api/agents/:id` (`/ws`, send message, chats, paginated messages, mark-read, decrypted media streaming, avatars)
- [[Hoshino-Backend/routes/database|Database & Migration Routes (`database.ts`)]] — `/api/database` (stats, retention settings, logs inventory/flush, prune, `VACUUM FULL`, cross-agent data migration)
- [[Hoshino-Backend/routes/cookies|Downloader Cookie Routes (`cookies.ts`)]] — `/api/cookies` (CRUD for `cookies/*-cookie.txt` files used dynamically by `yt-dlp`)
- [[Hoshino-Backend/routes/crashlytics|Crashlytics Routes (`crashlytics.ts`)]] — `/api/crashlytics` (summary, issues filter/detail, crash report ingestion, status updates, cleanup, safe test trigger)
- [[Hoshino-Backend/routes/analytics|Analytics Routes (`analytics.ts`)]] — `/api/analytics` (Measurement Protocol ingestion `/collect`, `/user-properties`, `/overview`, `/realtime`, `/events`, `/commands`, `/bluearchive`, `/users`, `/http`, `/export`, `/apps`, `/clear`)
- [[Hoshino-Backend/routes/system|System Version Routes (`system.ts`)]] — `/api/system` (`/version` reporting OTA bundle metadata, DB health, static frontend availability, and local LLM probe)

## 🧭 Navigation
- **Parent MOC**: [[Hoshino-Backend/README|Hoshino Backend MOC]]
- **Server Entry**: [[Hoshino-Backend/index|src/index.ts]]
- **Frontend Consumers**: [[Hoshino-Frontend/services/api|Frontend API Client]], [[Hoshino-Frontend/services/analyticsTracker|Analytics Tracker SDK]], [[Hoshino-Frontend/services/crashReporter|Crash Reporter SDK]]
