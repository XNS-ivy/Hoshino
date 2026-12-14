---
tags: [memory, backend, utils, android, node, shims]
aliases: [AndroidShim, androidShim.ts]
updated: 2026-12-14
---

# 📱 Android Runtime Shims & Persistent Data Helpers (`src/utils/androidShim.ts`)

> **Source Code**: [androidShim.ts](../../../Hoshino-Backend/src/utils/androidShim.ts)
> **Directory MOC**: [[Hoshino-Backend/utils/README|Backend Utilities MOC]]

## Role & Architectural Scope
Installs idempotent Node.js 18/20 runtime polyfills required by `baileys ^7.2.0`, `undici`, `@resvg/resvg-wasm`, and embedded `nodejs-mobile v18.20.4` `libnode.so` (including non-ICU `createNonIcuTextDecoderCtor` fallback for `TextDecoder(..., { fatal: true })` / `ERR_NO_ICU`, `globalThis.crypto`, `globalThis.File`, `URL.canParse`, `Promise.withResolvers`, `Object.groupBy`, `AbortSignal.any`, `node:zlib` `createZstdDecompress` + `ZSTD_d_windowLogMax` stub, and `node:util`/`node:worker_threads` `markAsUncloneable` no-op), and abstracts persistent storage paths so cached data/cookies/logs survive Android Layer-2 OTA slot swaps.

## Exports & Functions
- `installAndroidRuntimeShims(): void`: Auto-runs on import cleanly on both Bun and Node.
- `isAndroidContainerMode(): boolean`: True when `HOSHINO_CONTAINER === "1"` or `HOSHINO_DB_MODE === "pglite"`.
- `getRuntimeVersionLabel(): string`: Returns `Bun <ver>` or `Node <ver>` without referencing Bun-only globals in Node bundles.
- `sleepMs(ms): Promise<void>`: Portable sleep delegating to `Bun.sleep` or `setTimeout`.
- `resolveDataSubdir(...segments): string`: Maps to `HOSHINO_DATA_DIR/...` when set (outside ephemeral OTA slots) or `<cwd>/...` on desktop/VPS servers.
- `resolveNativeBinary(binaryName): string`: Looks up `HOSHINO_NATIVE_LIB_DIR/lib<name>.so` before falling back to `PATH`.
