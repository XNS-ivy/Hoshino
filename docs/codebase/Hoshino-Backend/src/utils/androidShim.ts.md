---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/utils/androidShim.ts`

**Source**: [androidShim.ts](../../../../../Hoshino-Backend/src/utils/androidShim.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 127
- **Symbols**: 6

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `installAndroidRuntimeShims` | `function` | [L10-L61](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L10-L61) | Installs lightweight Node.js 18/20 compatibility polyfills required by Baileys 7.2+ and Android libnode.so before app modules execute. |
| `isAndroidContainerMode` | `function` | [L68-L73](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L68-L73) | Returns true when running inside Android container sandbox or forced embedded PGlite mode. |
| `getRuntimeVersionLabel` | `function` | [L78-L82](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L78-L82) | Returns human-readable JS runtime label across Bun and Node.js hosts. |
| `sleepMs` | `function` | [L87-L92](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L87-L92) | Runtime-portable async sleep avoiding Bun-only globals when running on libnode.so. |
| `resolveDataSubdir` | `function` | [L98-L104](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L98-L104) | Resolves a persistent data path inside 'HOSHINO_DATA_DIR' (surviving Android OTA Slot A/B swaps), or falls back to '<cwd>/<segments>' on desktop/VPS servers. |
| `resolveNativeBinary` | `function` | [L110-L126](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L110-L126) | Resolves an executable binary from 'HOSHINO_NATIVE_LIB_DIR' / Android 'jniLibs' first (e.g. 'libffmpeg.so'), falling back cleanly to the plain binary name on PATH. |
