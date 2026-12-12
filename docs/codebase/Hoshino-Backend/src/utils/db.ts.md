---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/utils/db.ts`

**Source**: [db.ts](../../../../../Hoshino-Backend/src/utils/db.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 578
- **Symbols**: 2

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `closeDatabase` | `function` | [L19-L21](../../../../../Hoshino-Backend/src/utils/db.ts#L19-L21) | Gracefully flushes and closes the active SQL engine (critical for PGlite WAL durability on Android stop/OTA swap). |
| `initAuthDatabase` | `function` | [L26-L577](../../../../../Hoshino-Backend/src/utils/db.ts#L26-L577) | Initializes the 'auth' schema and required tables for Baileys multi-instance authentication and command management. |
