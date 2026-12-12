---
tags: [memory, backend, routes, system, android, ota]
aliases: [SystemRoutes, system.ts, /api/system/version]
updated: 2026-12-11
---

# 🩺 System Version & Health Probe Routes (`src/routes/system.ts`)

> **Source Code**: [system.ts](../../../Hoshino-Backend/src/routes/system.ts)
> **Directory MOC**: [[Hoshino-Backend/routes/README|Routes MOC]]

## Role & Architectural Scope
Provides the Android Layer-2 OTA health watchdog probe and Web Console diagnostics endpoint under `/api/system`.

## Endpoints
- **`GET /api/system/version`**: Evaluates `getSystemVersionSnapshot()` returning:
  - `service`: `"hoshino-backend"`
  - `bundleVersion`, `minNativeVersion`, `activeSlot`, `containerMode`, `runtime` (`bun-...` or `node-...`)
  - `frontendBundled` (via [[Hoshino-Backend/utils/frontendHost|frontendHost.ts]]), `dbConnected` (`SELECT 1`), `uptimeSec`, and `localLlm` health probe (via [[Hoshino-Backend/utils/localLlm|localLlm.ts]]).
- **`POST /api/system/shutdown`**: Protected container control endpoint (requires `HOSHINO_CONTAINER === "1"` and valid `x-hoshino-control-token` matching `HOSHINO_CONTROL_TOKEN`) triggering graceful socket + analytics + PGlite WAL shutdown prior to Android OTA slot switches.
