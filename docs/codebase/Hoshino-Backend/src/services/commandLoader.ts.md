---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/services/commandLoader.ts`

**Source**: [commandLoader.ts](../../../../../Hoshino-Backend/src/services/commandLoader.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 1174
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `CommandLoader` | `class` | [L29-L1171](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L29-L1171) | `export class CommandLoader {` |
| `CommandLoader.constructor` | `method` | [L48-L48](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L48-L48) | `private constructor() {}` |
| `CommandLoader.getInstance` | `method` | [L50-L55](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L50-L55) | `public static getInstance(): CommandLoader {` |
| `CommandLoader.init` | `method` | [L118-L141](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L118-L141) | Dynamically loads all commands from src/commands directory. |
| `CommandLoader.loadCommandsFromDir` | `method` | [L143-L180](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L143-L180) | `private async loadCommandsFromDir(dir: string): Promise<void> {` |
| `CommandLoader.getAllCommands` | `method` | [L185-L191](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L185-L191) | Gets all unique loaded commands. |
| `CommandLoader.getCommand` | `method` | [L196-L198](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L196-L198) | Looks up a registered command by any of its trigger names. |
