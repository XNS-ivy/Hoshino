---
id: TASK-020
status: solved
tags: [task, solved, backend, frontend, cookies, ytdlp, downloaders]
aliases: [TASK-020, Dynamic Downloader Cookies CRUD and yt-dlp Priority]
created: 2026-12-04
updated: 2026-12-04
---

# ✅ `TASK-020`: Dynamic `cookies/*-cookie.txt` CRUD & `yt-dlp` Cookie Integration

> **Status**: ✅ Solved — Ready for Runtime Verification
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Implemented Scope
1. **`.gitignore` Security Guard**: Added `cookies/*` + `!cookies/.gitkeep` to `Hoshino-Backend/.gitignore` so secret cookie files remain untracked while preserving `cookies/.gitkeep`.
2. **Backend Cookie Service ([[Hoshino-Backend/utils/cookies|cookies.ts]])**:
   - Implemented slug normalization (`<platform>-cookie.txt` inside `Hoshino-Backend/cookies/`), path-traversal guards, Netscape `#HttpOnly_` + header validation, Cookie-Editor JSON-to-Netscape conversion, full disk CRUD (`listCookies`, `readCookie`, `createCookie`, `updateCookie`, `deleteCookie`), and dynamic hot-loading helpers (`resolveCookieFile`, `withYtdlpCookies`).
3. **REST API Endpoints ([[Hoshino-Backend/routes/cookies|routes/cookies.ts]], [[Hoshino-Backend/index|index.ts]])**:
   - Mounted `/api/cookies` (`GET /`, `GET /:platform`, `POST /`, `PUT /:platform`, `DELETE /:platform`) with `/api/cookies/:platform` normalization in HTTP analytics.
4. **Downloader Integration ([[Hoshino-Backend/utils/instagram|instagram.ts]], [[Hoshino-Backend/utils/youtube|youtube.ts]], [[Hoshino-Backend/utils/facebook|facebook.ts]], [[Hoshino-Backend/utils/twitter|twitter.ts]])**:
   - Wired all `yt-dlp` downloaders via `withYtdlpCookies()`, prioritizing `yt-dlp` first for Instagram extraction while keeping automatic `igdl()` / `aio()` fallbacks for photo posts and carousels.
5. **Frontend CRUD UI ([[Hoshino-Frontend/components/modals/CookiesModal|CookiesModal.tsx]], [[Hoshino-Frontend/components/dashboard/Navbar|Navbar.tsx]], [[Hoshino-Frontend/pages/AgentListPage|AgentListPage.tsx]], [[Hoshino-Frontend/services/api|api.ts]], [[Hoshino-Frontend/types|types.ts]])**:
   - Added `Cookies` button with live count badge in `Navbar`, polling in `AgentListPage`, and `CookiesModal` supporting presets, file upload (`.txt`/`.json`), Netscape/JSON editor, edit/rename, and two-step delete confirmation.

## ✅ Verification
- Backend: `bun run typecheck` (exit 0), `bunx biome lint .` (168 files, 0 errors, 0 warnings), `bun test` (53 pass, 0 fail, 424 expects across 11 test files including `tests/cookies.test.ts`).
- Frontend: `bun run typecheck` (exit 0), `bun run lint` (`oxlint`, 54 files, 0 errors, 9 preexisting React hook warnings), `bun run build` (`tsc -b && vite build`, exit 0).
- Docs Vault Audit: `resolve-path.ts --audit` (`0` broken wikilinks / markdown links).
