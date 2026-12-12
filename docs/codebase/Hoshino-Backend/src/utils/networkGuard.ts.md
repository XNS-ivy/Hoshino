---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/utils/networkGuard.ts`

**Source**: [networkGuard.ts](../../../../../Hoshino-Backend/src/utils/networkGuard.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 305
- **Symbols**: 6

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `isPrivateIPv4` | `function` | [L7-L24](../../../../../Hoshino-Backend/src/utils/networkGuard.ts#L7-L24) | `function isPrivateIPv4(ip: string): boolean {` |
| `isPrivateOrReservedHost` | `function` | [L29-L65](../../../../../Hoshino-Backend/src/utils/networkGuard.ts#L29-L65) | Checks whether a hostname or IP literal targets loopback, private LAN, link-local, or cloud metadata ranges. |
| `assertSafeExternalUrl` | `function` | [L70-L94](../../../../../Hoshino-Backend/src/utils/networkGuard.ts#L70-L94) | Validates that an external URL uses strictly http(s) and does not point to private/loopback/metadata networks. |
| `withTimeout` | `function` | [L99-L119](../../../../../Hoshino-Backend/src/utils/networkGuard.ts#L99-L119) | Races any promise against a strict wall-clock deadline and cleans up its timer reliably. |
| `fetchBoundedBuffer` | `function` | [L124-L131](../../../../../Hoshino-Backend/src/utils/networkGuard.ts#L124-L131) | Performs an SSRF-safe external HTTP fetch with AbortSignal timeout and streaming byte cap. |
| `runCommandWithTimeout` | `function` | [L202-L205](../../../../../Hoshino-Backend/src/utils/networkGuard.ts#L202-L205) | Runs a subprocess command with an enforced timeout, killing stalled child processes cleanly. |
