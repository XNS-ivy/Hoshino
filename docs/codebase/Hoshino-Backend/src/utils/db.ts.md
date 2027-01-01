---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/utils/db.ts`

**Source**: [db.ts](../../../../../Hoshino-Backend/src/utils/db.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 708
- **Symbols**: 2

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `closeDatabase` | `function` | [L20-L22](../../../../../Hoshino-Backend/src/utils/db.ts#L20-L22) | Gracefully flushes and closes the active SQL engine (critical for PGlite WAL durability on Android stop/OTA swap). |
| `initAuthDatabase` | `function` | [L27-L707](../../../../../Hoshino-Backend/src/utils/db.ts#L27-L707) | Initializes the 'auth' schema and required tables for Baileys multi-instance authentication and command management. |
