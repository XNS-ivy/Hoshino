---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-31
---

# `Hoshino-Backend/src/repositories/agent.repository.ts`

**Source**: [agent.repository.ts](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 440
- **Symbols**: 9

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `AiReplyMode` | `type` | [L6-L38](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L6-L38) | `export type AiReplyMode = "concise" \| "normal"` |
| `AgentDbRecord` | `interface` | [L8-L38](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L8-L38) | `export interface AgentDbRecord {` |
| `AgentRepository` | `class` | [L40-L437](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L40-L437) | `export class AgentRepository {` |
| `AgentRepository.constructor` | `method` | [L46-L46](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L46-L46) | `private constructor() {}` |
| `AgentRepository.getInstance` | `method` | [L48-L53](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L48-L53) | `public static getInstance(): AgentRepository {` |
| `AgentRepository.initDatabase` | `method` | [L58-L67](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L58-L67) | Ensures database schema and tables are initialized once. |
| `AgentRepository.deleteAgentRecord` | `method` | [L301-L338](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L301-L338) | Deletes agent record and purges all associated multi-tenant tables from PostgreSQL. |
| `AgentRepository.findAllAgents` | `method` | [L343-L380](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L343-L380) | Retrieves all agents from PostgreSQL. |
| `AgentRepository.findAgentById` | `method` | [L385-L425](../../../../../Hoshino-Backend/src/repositories/agent.repository.ts#L385-L425) | Retrieves single agent by ID from PostgreSQL. |
