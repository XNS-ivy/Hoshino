---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/services/commandLoader.ts`

**Source**: [commandLoader.ts](../../../../../Hoshino-Backend/src/services/commandLoader.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 1143
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `CommandLoader` | `class` | [L29-L1140](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L29-L1140) | `export class CommandLoader {` |
| `CommandLoader.constructor` | `method` | [L45-L45](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L45-L45) | `private constructor() {}` |
| `CommandLoader.getInstance` | `method` | [L47-L52](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L47-L52) | `public static getInstance(): CommandLoader {` |
| `CommandLoader.init` | `method` | [L95-L110](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L95-L110) | Dynamically loads all commands from src/commands directory. |
| `CommandLoader.loadCommandsFromDir` | `method` | [L112-L149](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L112-L149) | `private async loadCommandsFromDir(dir: string): Promise<void> {` |
| `CommandLoader.getAllCommands` | `method` | [L154-L160](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L154-L160) | Gets all unique loaded commands. |
| `CommandLoader.getCommand` | `method` | [L165-L167](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L165-L167) | Looks up a registered command by any of its trigger names. |
