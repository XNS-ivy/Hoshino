---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/utils/frontendHost.ts`

**Source**: [frontendHost.ts](../../../../../Hoshino-Backend/src/utils/frontendHost.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 113
- **Symbols**: 3

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `resolveFrontendBundleDir` | `function` | [L25-L33](../../../../../Hoshino-Backend/src/utils/frontendHost.ts#L25-L33) | Resolves the active static frontend build directory when 'HOSHINO_FRONTEND_DIR' contains 'index.html'. |
| `resolveSafeStaticFilePath` | `function` | [L38-L57](../../../../../Hoshino-Backend/src/utils/frontendHost.ts#L38-L57) | Safely maps a request pathname inside 'frontendDir' preventing directory traversal outside root. |
| `serveFrontendAssetOrSpa` | `function` | [L62-L112](../../../../../Hoshino-Backend/src/utils/frontendHost.ts#L62-L112) | Attempts to serve a static asset or SPA fallback ('index.html') from 'frontendDir'. Returns 'null' for '/api/*'. |
