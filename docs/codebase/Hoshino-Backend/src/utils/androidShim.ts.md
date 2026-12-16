---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-16
---

# `Hoshino-Backend/src/utils/androidShim.ts`

**Source**: [androidShim.ts](../../../../../Hoshino-Backend/src/utils/androidShim.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 303
- **Symbols**: 8

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `TextDecoderCtor` | `type` | [L7-L13](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L7-L13) | `export type TextDecoderCtor = {` |
| `createNonIcuTextDecoderCtor` | `function` | [L18-L40](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L18-L40) | Wraps a 'TextDecoder' constructor so '{ fatal: true }' or non-UTF8 ICU labels never throw 'ERR_NO_ICU' on 'nodejs-mobile'. |
| `installAndroidRuntimeShims` | `function` | [L47-L237](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L47-L237) | Installs lightweight Node.js 18/20 compatibility polyfills required by Baileys 7.2+ and Android libnode.so before app modules execute. |
| `isAndroidContainerMode` | `function` | [L244-L249](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L244-L249) | Returns true when running inside Android container sandbox or forced embedded PGlite mode. |
| `getRuntimeVersionLabel` | `function` | [L254-L258](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L254-L258) | Returns human-readable JS runtime label across Bun and Node.js hosts. |
| `sleepMs` | `function` | [L263-L268](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L263-L268) | Runtime-portable async sleep avoiding Bun-only globals when running on libnode.so. |
| `resolveDataSubdir` | `function` | [L274-L280](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L274-L280) | Resolves a persistent data path inside 'HOSHINO_DATA_DIR' (surviving Android OTA Slot A/B swaps), or falls back to '<cwd>/<segments>' on desktop/VPS servers. |
| `resolveNativeBinary` | `function` | [L286-L302](../../../../../Hoshino-Backend/src/utils/androidShim.ts#L286-L302) | Resolves an executable binary from 'HOSHINO_NATIVE_LIB_DIR' / Android 'jniLibs' first (e.g. 'libffmpeg.so'), falling back cleanly to the plain binary name on PATH. |
