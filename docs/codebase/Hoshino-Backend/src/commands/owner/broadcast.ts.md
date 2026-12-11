---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/commands/owner/broadcast.ts`

**Source**: [broadcast.ts](../../../../../../Hoshino-Backend/src/commands/owner/broadcast.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 240
- **Symbols**: 6

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `BroadcastScope` | `type` | [L9-L16](../../../../../../Hoshino-Backend/src/commands/owner/broadcast.ts#L9-L16) | `export type BroadcastScope = "gc" \| "pc" \| "all"` |
| `ParsedBroadcastOptions` | `interface` | [L11-L16](../../../../../../Hoshino-Backend/src/commands/owner/broadcast.ts#L11-L16) | `export interface ParsedBroadcastOptions {` |
| `parseBroadcastOptions` | `function` | [L21-L58](../../../../../../Hoshino-Backend/src/commands/owner/broadcast.ts#L21-L58) | Parses broadcast target flags ('--gc', '--pc', '--all', '--delay=N', '--preview') safely. |
| `resolveBroadcastTargets` | `function` | [L60-L63](../../../../../../Hoshino-Backend/src/commands/owner/broadcast.ts#L60-L63) | `async function resolveBroadcastTargets(` |
| `sleep` | `function` | [L105-L237](../../../../../../Hoshino-Backend/src/commands/owner/broadcast.ts#L105-L237) | `const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))` |
| `command` | `command` | [L107-L237](../../../../../../Hoshino-Backend/src/commands/owner/broadcast.ts#L107-L237) | `const command: ICommand = {` |
