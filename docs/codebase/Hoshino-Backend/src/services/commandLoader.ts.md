---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-31
---

# `Hoshino-Backend/src/services/commandLoader.ts`

**Source**: [commandLoader.ts](../../../../../Hoshino-Backend/src/services/commandLoader.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 1246
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `CommandLoader` | `class` | [L31-L1243](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L31-L1243) | `export class CommandLoader {` |
| `CommandLoader.constructor` | `method` | [L50-L50](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L50-L50) | `private constructor() {}` |
| `CommandLoader.getInstance` | `method` | [L52-L57](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L52-L57) | `public static getInstance(): CommandLoader {` |
| `CommandLoader.init` | `method` | [L120-L143](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L120-L143) | Dynamically loads all commands from src/commands directory. |
| `CommandLoader.loadCommandsFromDir` | `method` | [L145-L182](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L145-L182) | `private async loadCommandsFromDir(dir: string): Promise<void> {` |
| `CommandLoader.getAllCommands` | `method` | [L187-L193](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L187-L193) | Gets all unique loaded commands. |
| `CommandLoader.getCommand` | `method` | [L198-L200](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L198-L200) | Looks up a registered command by any of its trigger names. |
