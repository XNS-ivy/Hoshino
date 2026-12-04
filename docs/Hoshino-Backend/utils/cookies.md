---
tags: [memory, backend, utils, cookies, ytdlp, security]
aliases: [CookiesManager, cookies.ts, resolveCookieFile, withYtdlpCookies]
updated: 2026-12-04
---

# 🍪 Downloader Cookies Manager (`cookies.ts`)

**Source Code**: [Hoshino-Backend/src/utils/cookies.ts](../../../Hoshino-Backend/src/utils/cookies.ts)

> [!NOTE]
> Manages dynamic Netscape `cookies.txt` files inside `Hoshino-Backend/cookies/` following the `<platform>-cookie.txt` convention from `cookies/.gitkeep`, exposing safe CRUD helpers for REST APIs and hot-reloading cookie paths into `youtube-dl-exec` (`yt-dlp`) without restarts.

---

## 🔗 Dependencies
- **External**: `node:fs/promises`, `node:path`
- **Consumers**: [[Hoshino-Backend/routes/cookies|cookies.ts]], [[Hoshino-Backend/utils/instagram|instagram.ts]], [[Hoshino-Backend/utils/youtube|youtube.ts]], [[Hoshino-Backend/utils/facebook|facebook.ts]], [[Hoshino-Backend/utils/twitter|twitter.ts]]

---

## 📦 Exports, Errors & Types
- `COOKIES_DIR` (`Hoshino-Backend/cookies/`), `COOKIE_FILE_SUFFIX = "-cookie.txt"`
- Errors: `CookieValidationError` (400), `CookieNotFoundError` (404), `CookieConflictError` (409)
- `CookieSummary`: `{ platform, fileName, sizeBytes, cookieCount, domains, updatedAt }`
- `CookieDetail`: `CookieSummary & { content }`

---

## 🔧 Functions
- **`normalizeCookiePlatform(input: string): string` & `toCookieFilename(platformOrFile: string): string`**: Enforces `[a-z0-9][a-z0-9_-]{0,47}` slugs, rejects path traversal (`..`, `/`, `\`, `\0`), and maps to `<platform>-cookie.txt`.
- **`parseAndNormalizeCookieContent(rawContent: string)`**: Validates size (`<= 2 MB`), preserves `#HttpOnly_` entries, ensures `# Netscape HTTP Cookie File` header, and converts Cookie-Editor JSON arrays into standard 7-column Netscape lines.
- **`listCookies()` / `readCookie()` / `createCookie()` / `updateCookie()` / `deleteCookie()`**: Full filesystem CRUD (`listCookies()` omits raw secret values).
- **`resolveCookieFile(platform)` & `withYtdlpCookies(platform, options)`**: Dynamically checks `<platform>-cookie.txt` (plus aliases like `ig`, `yt`, `fb`, `x`) and attaches `{ cookies: filePath }` to `yt-dlp` options.
