---
tags: [memory, backend, utils, android, static-host]
aliases: [FrontendHost, frontendHost.ts]
updated: 2026-12-11
---

# 🌐 Static Frontend SPA Host (`src/utils/frontendHost.ts`)

> **Source Code**: [frontendHost.ts](../../../Hoshino-Backend/src/utils/frontendHost.ts)
> **Directory MOC**: [[Hoshino-Backend/utils/README|Backend Utilities MOC]]

## Role & Architectural Scope
Allows `Hoshino-Backend` (notably inside Android's self-hosted `LOCAL_CONTAINER` WebView) to serve built Vite React assets directly from `process.env.HOSHINO_FRONTEND_DIR` on a single backend port with SPA routing fallback and path traversal protection.

## Exports & Functions
- `resolveFrontendBundleDir(): string | null`: Resolves `HOSHINO_FRONTEND_DIR` when `index.html` exists inside it.
- `resolveSafeStaticFilePath(frontendDir, requestPathname): string | null`: Decodes URI and enforces strict path containment inside `frontendDir`.
- `serveFrontendAssetOrSpa(frontendDir, requestPathname): Promise<Response | null>`: Returns `null` for `/api/*` passthrough, `403` on directory escape attempts, MIME-typed static assets (`/assets/*` with `immutable`), or SPA `index.html` fallback on extensionless UI routes.
