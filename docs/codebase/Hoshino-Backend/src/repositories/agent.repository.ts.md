---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/repositories/agent.repository.ts`

**Source**: [agent.repository.ts](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 364
- **Symbols**: 8

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `AgentDbRecord` | `interface` | [L6-L29](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L6-L29) | `export interface AgentDbRecord {` |
| `AgentRepository` | `class` | [L31-L361](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L31-L361) | `export class AgentRepository {` |
| `AgentRepository.constructor` | `method` | [L37-L37](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L37-L37) | `private constructor() {}` |
| `AgentRepository.getInstance` | `method` | [L39-L44](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L39-L44) | `public static getInstance(): AgentRepository {` |
| `AgentRepository.initDatabase` | `method` | [L49-L58](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L49-L58) | Ensures database schema and tables are initialized once. |
| `AgentRepository.deleteAgentRecord` | `method` | [L239-L276](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L239-L276) | Deletes agent record and purges all associated multi-tenant tables from PostgreSQL. |
| `AgentRepository.findAllAgents` | `method` | [L281-L311](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L281-L311) | Retrieves all agents from PostgreSQL. |
| `AgentRepository.findAgentById` | `method` | [L316-L349](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L316-L349) | Retrieves single agent by ID from PostgreSQL. |
