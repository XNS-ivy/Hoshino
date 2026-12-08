---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/repositories/agent.repository.ts`

**Source**: [agent.repository.ts](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 340
- **Symbols**: 8

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `AgentDbRecord` | `interface` | [L6-L27](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L6-L27) | `export interface AgentDbRecord {` |
| `AgentRepository` | `class` | [L29-L337](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L29-L337) | `export class AgentRepository {` |
| `AgentRepository.constructor` | `method` | [L35-L35](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L35-L35) | `private constructor() {}` |
| `AgentRepository.getInstance` | `method` | [L37-L42](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L37-L42) | `public static getInstance(): AgentRepository {` |
| `AgentRepository.initDatabase` | `method` | [L47-L56](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L47-L56) | Ensures database schema and tables are initialized once. |
| `AgentRepository.deleteAgentRecord` | `method` | [L219-L256](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L219-L256) | Deletes agent record and purges all associated multi-tenant tables from PostgreSQL. |
| `AgentRepository.findAllAgents` | `method` | [L261-L289](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L261-L289) | Retrieves all agents from PostgreSQL. |
| `AgentRepository.findAgentById` | `method` | [L294-L325](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L294-L325) | Retrieves single agent by ID from PostgreSQL. |
