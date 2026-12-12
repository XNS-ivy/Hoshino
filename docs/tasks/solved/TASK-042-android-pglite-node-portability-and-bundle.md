---
id: TASK-042
status: solved
tags: [task, solved, backend, pglite, android, bundling]
aliases: [TASK-042, Phase 2 PGlite Adapter Node Portability and OTA Bundle]
created: 2026-12-11
updated: 2026-12-11
---

# ✅ `TASK-042`: Android Phase 2 — `nodejs-mobile` Runtime Shims, `@electric-sql/pglite` DB Adapter & OTA Bundle Builder

> **Status**: ✅ Solved *(Backend tests & Node.js + PGlite boot smoke test verified on host; Android APK integration completed in [[tasks/solved/TASK-043-android-sharp-ui-container-isolation-and-ota|TASK-043]])*
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]] · **Parent Blueprint**: [[architecture/android-version|Android Version Plan]]

## 🎯 Objective & Scope
Made `Hoshino-Backend` (`baileys 7.2.0`, `elysia ^1.4.32`, PostgreSQL `auth.*`/`public.*`, 93 commands) portable to embedded **Node.js (`libnode.so`) + `@electric-sql/pglite` (`NodeFS`)** while preserving 100% native Bun + `Bun.SQL` speed on server/VPS hosts:
1. Runtime shims (`androidShim.ts`) + persistent `HOSHINO_DATA_DIR` paths across `cookies.ts`, `logger.ts`, `raid.ts`, `expressions.ts`, `momotalkScraper.ts`, `schaledb.ts` + `resolveNativeBinary` (`HOSHINO_NATIVE_LIB_DIR`).
2. Unified SQL adapter (`dbAdapter.ts` wired into `db.ts` + `closeDatabase()`) supporting `Bun.SQL` & PGlite (`NodeFS`), `sql(list)` `IN (...)` fragments, `.unsafe()` `VACUUM`/`REINDEX` fallbacks, and ACID `.begin()` transactions without statically importing `"bun"`.
3. Portable `@elysiajs/node` adapter on `index.ts` & `messages.ts` (`.ws`), `CommandLoader.registerStaticCommands()`, protected `POST /api/system/shutdown`, dual-runtime `networkGuard.ts:runCommandWithTimeout`, `crashlytics.ts` `node:crypto`, and `ytdlp.ts` custom binary override.
4. Fluent `imageProcessor.ts` adapter routing native `sharp` (server) smoothly to `jimp` + `@resvg/resvg-wasm` + `ffmpeg` fallback inside Android containers.
5. Deterministic packager `scripts/build-android-bundle.ts` (`bun run build:android`) bundling backend ESM + static commands + required `.wasm`/`.data` sidecars (`pglite`, `initdb`, `resvg`, `baileys-core` `wasm/simd.wasm` + `nosimd.wasm`, `libwebp.wasm`) + `frontend/` SPA into `hoshino-ota-bundle.tar.gz` + SHA-256 `manifest.json`.

## 🧩 Related Modules
- [[architecture/android-version|Android Version Plan]]
- [[Hoshino-Backend/utils/androidShim|androidShim.ts]]
- [[Hoshino-Backend/utils/dbAdapter|dbAdapter.ts]]
- [[Hoshino-Backend/utils/db|db.ts]]
- [[Hoshino-Backend/utils/imageProcessor|imageProcessor.ts]]
- [[Hoshino-Backend/utils/networkGuard|networkGuard.ts]]
- [[Hoshino-Backend/routes/system|System Routes]]
- [[Hoshino-Backend/index|src/index.ts]]

## ✅ Verification Results
- **Backend Automated Checks**:
  - `bun run typecheck` -> Passed (`0` errors)
  - `bunx biome lint .` -> Passed (`0` errors across `184` files)
  - `bun test` -> Passed (`104 pass`, `0 fail`, `745` expects across `17` files including real NodeFS PGlite & portable ImageProcessor suites in [pgliteAdapter.test.ts](../../../Hoshino-Backend/tests/pgliteAdapter.test.ts))
- **Bundler & Real Node.js Runtime Smoke Boot**:
  - `bun run build:android -- --version 2.5.0` -> Built `10,896,973`-byte `hoshino-ota-bundle.tar.gz` (`93` commands + SPA UI) + `manifest.json`.
  - Executed `node dist/android/bundle/backend/backend.mjs` (`node-v26.13.1`, `HOSHINO_CONTAINER=1`, `HOSHINO_DB_MODE=pglite`): booted clean PGlite `initAuthDatabase()`, verified `GET /api/system/version` (`dbConnected: true`, `frontendBundled: true`), `GET /api/agents` (`[]`), `GET /` HTML, and `POST /api/system/shutdown`.
