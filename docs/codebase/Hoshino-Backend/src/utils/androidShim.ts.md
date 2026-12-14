---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-14
---

# `Hoshino-Backend/src/utils/androidShim.ts`

**Source**: [androidShim.ts](../../../../../Hoshino-Backend/src/utils/androidShim.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 253
- **Symbols**: 6

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `installAndroidRuntimeShims` | `function` | [L12-L187](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L12-L187) | Installs lightweight Node.js 18/20 compatibility polyfills required by Baileys 7.2+ and Android libnode.so before app modules execute. |
| `isAndroidContainerMode` | `function` | [L194-L199](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L194-L199) | Returns true when running inside Android container sandbox or forced embedded PGlite mode. |
| `getRuntimeVersionLabel` | `function` | [L204-L208](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L204-L208) | Returns human-readable JS runtime label across Bun and Node.js hosts. |
| `sleepMs` | `function` | [L213-L218](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L213-L218) | Runtime-portable async sleep avoiding Bun-only globals when running on libnode.so. |
| `resolveDataSubdir` | `function` | [L224-L230](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L224-L230) | Resolves a persistent data path inside 'HOSHINO_DATA_DIR' (surviving Android OTA Slot A/B swaps), or falls back to '<cwd>/<segments>' on desktop/VPS servers. |
| `resolveNativeBinary` | `function` | [L236-L252](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L236-L252) | Resolves an executable binary from 'HOSHINO_NATIVE_LIB_DIR' / Android 'jniLibs' first (e.g. 'libffmpeg.so'), falling back cleanly to the plain binary name on PATH. |
