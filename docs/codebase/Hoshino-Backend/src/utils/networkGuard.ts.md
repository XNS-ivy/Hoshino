---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/utils/networkGuard.ts`

**Source**: [networkGuard.ts](../../../../../Hoshino-Backend/src/utils/networkGuard.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 240
- **Symbols**: 6

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `isPrivateIPv4` | `function` | [L4-L21](../../../../../Hoshino-Backend/src/utils/networkGuard.ts#L4-L21) | `function isPrivateIPv4(ip: string): boolean {` |
| `isPrivateOrReservedHost` | `function` | [L26-L62](../../../../../Hoshino-Backend/src/utils/networkGuard.ts#L26-L62) | Checks whether a hostname or IP literal targets loopback, private LAN, link-local, or cloud metadata ranges. |
| `assertSafeExternalUrl` | `function` | [L67-L91](../../../../../Hoshino-Backend/src/utils/networkGuard.ts#L67-L91) | Validates that an external URL uses strictly http(s) and does not point to private/loopback/metadata networks. |
| `withTimeout` | `function` | [L96-L116](../../../../../Hoshino-Backend/src/utils/networkGuard.ts#L96-L116) | Races any promise against a strict wall-clock deadline and cleans up its timer reliably. |
| `fetchBoundedBuffer` | `function` | [L121-L128](../../../../../Hoshino-Backend/src/utils/networkGuard.ts#L121-L128) | Performs an SSRF-safe external HTTP fetch with AbortSignal timeout and streaming byte cap. |
| `runCommandWithTimeout` | `function` | [L195-L198](../../../../../Hoshino-Backend/src/utils/networkGuard.ts#L195-L198) | Runs a subprocess command with an enforced timeout, killing stalled child processes cleanly. |
