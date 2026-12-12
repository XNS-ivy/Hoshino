---
tags: [memory, backend, utils, security, ssrf, timeout]
aliases: [networkGuard, assertSafeExternalUrl, fetchBoundedBuffer, runCommandWithTimeout]
updated: 2026-12-11
---

# 🛡️ SSRF & Subprocess Timeout Guard (`networkGuard.ts`)

**Source Code**: [Hoshino-Backend/src/utils/networkGuard.ts](../../../Hoshino-Backend/src/utils/networkGuard.ts)

> [!NOTE]
> Centralizes SSRF host validation, bounded HTTP fetching (`AbortSignal.timeout` + byte stream limit), generic `Promise` timeout racing, and child-process termination guards (`Bun.spawn` kill-on-timeout) across downloaders, Web Console media routes, albums, and FFmpeg converters.

---

## 🔧 Exported Functions
- **`isPrivateOrReservedHost(hostname: string): boolean`**: Detects loopback (`localhost`, `127.0.0.0/8`, `::1`), RFC1918 private LAN (`10/8`, `172.16/12`, `192.168/16`), link-local/cloud metadata (`169.254.0.0/16`, `metadata.google.internal`), CGNAT (`100.64/10`), ULA IPv6 (`fc/fd/fe80`), `::ffff:` mapped IPv4, and `.local`/`.internal` domains.
- **`assertSafeExternalUrl(rawUrl: string): string`**: Enforces strictly `http:` / `https:` URLs and rejects private/reserved destinations.
- **`withTimeout<T>(promise, timeoutMs, timeoutMessage, errorName?): Promise<T>`**: Races async operations against a strict deadline and clears timers cleanly.
- **`fetchBoundedBuffer(rawUrl, options?)`**: Performs SSRF-checked external fetch with `AbortSignal.timeout` and streaming chunk accumulation bounded by `maxBytes` (default `50 MB`), returning `{ buffer, contentType?, contentDisposition? }`.
- **`runCommandWithTimeout(cmd: string[], timeoutMs = 35_000)`**: Spawns child processes (`ffmpeg`, `ffprobe`, resolved via [[Hoshino-Backend/utils/androidShim\|androidShim.resolveNativeBinary()]]) cleanly across `Bun.spawn` and Node.js `child_process.spawn` with automatic kill-on-timeout and `MediaConversionError` naming.
