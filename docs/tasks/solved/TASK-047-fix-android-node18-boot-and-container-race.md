---
id: TASK-047
status: solved
tags: [task, solved, android, backend, nodejs-mobile, ota]
aliases: [TASK-047, Fix Android Node 18 OTA Boot & Container Race]
created: 2026-12-14
updated: 2026-12-14
---

# ✅ `TASK-047`: Fix `slot_b v2.5.0` OTA 60s Probe Timeout (`nodejs-mobile v18.20.4` Compat & `:container` Boot Race)

> **Status**: ✅ Solved (Awaiting User Runtime Verification)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Root Causes Found
1. **Top-Level Node 18 Crash in `backend.mjs`**: Testing the extracted `ota-v2.5.0` `backend.mjs` directly against **Node v18.20.4** (matching `nodejs-mobile v18.20.4` `libnode.so`) revealed three fatal module-load errors:
   - `SyntaxError: Invalid regular expression flags` (`file-type` RegExp `/v` flag unsupported in Node 18).
   - `TypeError: Cannot read properties of undefined (reading 'bind')` (`undici` calling `zlib.createZstdDecompress.bind(...)` at module evaluation).
   - `TypeError: e.util.markAsUncloneable is not a function` (`undici` `CacheStorage` calling `markAsUncloneable` missing on Node 18).
   - `TypeError [ERR_NO_ICU]: "fatal" option is not supported on Node.js compiled without ICU` (`@resvg/resvg-wasm` calling `new TextDecoder("utf-8", { ignoreBOM: true, fatal: true })` on ICU-less `nodejs-mobile`).
2. **`:container` Stop/Start Race & Silent `libnode.so` Stdio**:
   - `HoshinoContainerManager.stopInternal()` called `startService(ACTION_STOP)` even when `:container` wasn't running yet, risking an `ACTION_STOP` / `ACTION_START` race during OTA rollout.
   - `node_bridge.cpp` did not redirect `stdout`/`stderr`, hiding any V8 startup stack trace from `ContainerLogsScreen`.
   - `HoshinoContainerService.buildNotification()` used full-color `ic_launcher_foreground` as `setSmallIcon`.

## ✅ Completed Fixes
- Added `esbuild` (`devDependencies`) and downleveled `backend.mjs` with `esbuild.transform(..., { loader: "js", target: "node18", format: "esm", minify: true })` in [build-android-bundle.ts](../../../Hoshino-Backend/scripts/build-android-bundle.ts).
- Added Node 18 & non-ICU polyfills in [androidShim.ts](../../../Hoshino-Backend/src/utils/androidShim.ts) (`createNonIcuTextDecoderCtor` stripping `fatal: true` on `ERR_NO_ICU`, `globalThis.File`, `Object.groupBy`, `AbortSignal.any`, `node:zlib` `createZstdDecompress` + `ZSTD_d_windowLogMax`, and `node:util`/`node:worker_threads` `markAsUncloneable`), plus unit test coverage in [pgliteAdapter.test.ts](../../../Hoshino-Backend/tests/pgliteAdapter.test.ts).
- Verified locally on **Node v18.20.4**: `GET /api/system/version` returned `200 OK` with `"dbConnected":true`, `"runtime":"node-v18.20.4"`, and 275 loaded command triggers.
- Fixed stop/start race in [HoshinoContainerManager.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt) & [HoshinoContainerService.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt), added monochrome `res/drawable/ic_stat_hoshino.xml`, and wired `stdout`/`stderr` pipe forwarding in [node_bridge.cpp](../../../android/app/src/main/cpp/node_bridge.cpp) & [NodeContainerJni.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt).
- Updated `.github/workflows/ci.yml`, `android-ci.yml`, and `release-android-ota.yml` to Node 24 action versions (`actions/checkout@v6`, `actions/cache@v6`, `actions/setup-java@v6`, `actions/upload-artifact@v7`, `actions/download-artifact@v8`, `gradle/actions/setup-gradle@v6`, `FORCE_JAVASCRIPT_ACTIONS_TO_NODE24: true`).
