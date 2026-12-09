---
tags: [codebase-mirror, auto-generated, backend-tests]
updated: 2026-12-09
---

# `Hoshino-Backend/tests/baileysRestartDurability.test.ts`

**Source**: [baileysRestartDurability.test.ts](../../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Tests
- **Lines**: 995
- **Symbols**: 8

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `flattenSql` | `function` | [L49-L51](../../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts#L49-L51) | Normalizes multi-line tagged template SQL for pattern matching in unit tests. |
| `parsePgTextArray` | `function` | [L56-L68](../../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts#L56-L68) | Parses PostgreSQL '{"a","b"}' text array literals used in 'ANY($1::text[])'. |
| `MockAuthDatabase` | `class` | [L74-L185](../../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts#L74-L185) | In-memory PostgreSQL double simulating 'auth.credentials' and 'auth.keys' with configurable per-operation write delays to expose race conditions. |
| `MockAuthDatabase.createClient` | `method` | [L80-L184](../../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts#L80-L184) | `createClient(): AuthSqlClient {` |
| `PostgresAuth Restart Durability & Key Hydration` | `describe` | [L195-L516](../../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts#L195-L516) | `describe("PostgresAuth Restart Durability & Key Hydration", () => {` |
| `Baileys Logger Bridge & Semantic Telemetry` | `describe` | [L518-L608](../../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts#L518-L608) | `describe("Baileys Logger Bridge & Semantic Telemetry", () => {` |
| `Group Metadata Timeout, Deduplication & Negative Cooldown` | `describe` | [L610-L664](../../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts#L610-L664) | `describe("Group Metadata Timeout, Deduplication & Negative Cooldown", () => {` |
| `Handlers Isolation & Socket Identity Guards` | `describe` | [L666-L994](../../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts#L666-L994) | `describe("Handlers Isolation & Socket Identity Guards", () => {` |
