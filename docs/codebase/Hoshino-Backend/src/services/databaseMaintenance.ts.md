---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/services/databaseMaintenance.ts`

**Source**: [databaseMaintenance.ts](../../../../../Hoshino-Backend/src/services/databaseMaintenance.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 118
- **Symbols**: 6

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `DatabaseMaintenanceService` | `class` | [L5-L115](../../../../../Hoshino-Backend/src/services/databaseMaintenance.ts#L5-L115) | `export class DatabaseMaintenanceService {` |
| `DatabaseMaintenanceService.constructor` | `method` | [L10-L10](../../../../../Hoshino-Backend/src/services/databaseMaintenance.ts#L10-L10) | `private constructor() {}` |
| `DatabaseMaintenanceService.getInstance` | `method` | [L12-L17](../../../../../Hoshino-Backend/src/services/databaseMaintenance.ts#L12-L17) | `public static getInstance(): DatabaseMaintenanceService {` |
| `DatabaseMaintenanceService.start` | `method` | [L22-L38](../../../../../Hoshino-Backend/src/services/databaseMaintenance.ts#L22-L38) | Starts the recurring maintenance loop (every 6 hours). |
| `DatabaseMaintenanceService.stop` | `method` | [L43-L48](../../../../../Hoshino-Backend/src/services/databaseMaintenance.ts#L43-L48) | Stops the recurring maintenance loop. |
| `DatabaseMaintenanceService.runMaintenance` | `method` | [L53-L114](../../../../../Hoshino-Backend/src/services/databaseMaintenance.ts#L53-L114) | Executes automated pruning if enabled in database settings. |
