---
tags: [memory, backend, routes, cookies, crud]
aliases: [CookieRoutes, /api/cookies]
updated: 2026-12-04
---

# 🍪 Cookie Management Routes (`src/routes/cookies.ts`)

**Source Code**: [Hoshino-Backend/src/routes/cookies.ts](../../../Hoshino-Backend/src/routes/cookies.ts)

> [!NOTE]
> ElysiaJS REST CRUD controller mounted at `/api/cookies` in [[Hoshino-Backend/index|src/index.ts]] for managing dynamic `*-cookie.txt` files used by `yt-dlp` downloaders.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/cookies|cookies.ts]], [[Hoshino-Backend/utils/logger|logger]]
- **Consumers**: [[Hoshino-Backend/index|src/index.ts]], [[Hoshino-Frontend/services/api|Frontend API Client]], [[Hoshino-Frontend/components/modals/CookiesModal|CookiesModal]]

---

## 🌐 Endpoints (`/api/cookies`)
- `GET /api/cookies`: Lists all `*-cookie.txt` files (`CookieSummary[]`, secret token values omitted).
- `GET /api/cookies/:platform`: Reads a specific `<platform>-cookie.txt` including normalized `content` (`CookieDetail`).
- `POST /api/cookies`: Creates `<platform>-cookie.txt` (`{ platform, content, overwrite? }`), returning `201` or `409` on duplicate.
- `PUT /api/cookies/:platform`: Updates content and optionally renames via `{ content, newPlatform? }`.
- `DELETE /api/cookies/:platform`: Deletes `<platform>-cookie.txt` from disk.
