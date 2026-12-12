---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/routes/system.ts`

**Source**: [system.ts](../../../../../Hoshino-Backend/src/routes/system.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 120
- **Symbols**: 4

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `SystemVersionSnapshot` | `interface` | [L7-L18](../../../../../Hoshino-Backend/src/routes/system.ts#L7-L18) | `export interface SystemVersionSnapshot {` |
| `registerShutdownHandler` | `function` | [L26-L28](../../../../../Hoshino-Backend/src/routes/system.ts#L26-L28) | Registers the server graceful shutdown callback triggered by Android container lifecycle control. |
| `getSystemVersionSnapshot` | `function` | [L33-L75](../../../../../Hoshino-Backend/src/routes/system.ts#L33-L75) | Computes runtime environment, bundle metadata, DB health, and local LLM availability for Android OTA probes. |
| `systemRoutes` | `router` | [L77-L77](../../../../../Hoshino-Backend/src/routes/system.ts#L77-L77) | `export const systemRoutes = new Elysia({ prefix: "/api/system" })` |
