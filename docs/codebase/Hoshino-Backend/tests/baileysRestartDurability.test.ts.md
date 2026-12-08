---
tags: [codebase-mirror, auto-generated, backend-tests]
updated: 2026-12-08
---

# `Hoshino-Backend/tests/baileysRestartDurability.test.ts`

**Source**: [baileysRestartDurability.test.ts](../../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Tests
- **Lines**: 673
- **Symbols**: 8

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `flattenSql` | `function` | [L38-L40](../../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts#L38-L40) | Normalizes multi-line tagged template SQL for pattern matching in unit tests. |
| `parsePgTextArray` | `function` | [L45-L57](../../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts#L45-L57) | Parses PostgreSQL '{"a","b"}' text array literals used in 'ANY($1::text[])'. |
| `MockAuthDatabase` | `class` | [L63-L156](../../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts#L63-L156) | In-memory PostgreSQL double simulating 'auth.credentials' and 'auth.keys' with configurable per-operation write delays to expose race conditions. |
| `MockAuthDatabase.createClient` | `method` | [L69-L155](../../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts#L69-L155) | `createClient(): AuthSqlClient {` |
| `PostgresAuth Restart Durability & Key Hydration` | `describe` | [L166-L399](../../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts#L166-L399) | `describe("PostgresAuth Restart Durability & Key Hydration", () => {` |
| `Baileys Logger Bridge & Semantic Telemetry` | `describe` | [L401-L491](../../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts#L401-L491) | `describe("Baileys Logger Bridge & Semantic Telemetry", () => {` |
| `Group Metadata Timeout, Deduplication & Negative Cooldown` | `describe` | [L493-L547](../../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts#L493-L547) | `describe("Group Metadata Timeout, Deduplication & Negative Cooldown", () => {` |
| `Handlers Isolation & Socket Identity Guards` | `describe` | [L549-L672](../../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts#L549-L672) | `describe("Handlers Isolation & Socket Identity Guards", () => {` |
