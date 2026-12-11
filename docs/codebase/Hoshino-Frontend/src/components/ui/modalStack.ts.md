---
tags: [codebase-mirror, auto-generated, frontend-source]
updated: 2026-12-11
---

# `Hoshino-Frontend/src/components/ui/modalStack.ts`

**Source**: [modalStack.ts](../../../../../../Hoshino-Frontend/src/components/ui/modalStack.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Frontend Source
- **Lines**: 25
- **Symbols**: 4

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `pushModalToken` | `function` | [L4-L6](../../../../../../Hoshino-Frontend/src/components/ui/modalStack.ts#L4-L6) | Registers a mounted modal instance on top of the active stack. |
| `removeModalToken` | `function` | [L9-L14](../../../../../../Hoshino-Frontend/src/components/ui/modalStack.ts#L9-L14) | Removes an unmounted modal instance from the stack. |
| `isTopModalToken` | `function` | [L17-L19](../../../../../../Hoshino-Frontend/src/components/ui/modalStack.ts#L17-L19) | Returns true only when 'token' owns the top-most Escape key layer. |
| `hasActiveModals` | `function` | [L22-L24](../../../../../../Hoshino-Frontend/src/components/ui/modalStack.ts#L22-L24) | Tracks active modal overlay count for safe body scroll locking. |
