---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/services/commandLoader.ts`

**Source**: [commandLoader.ts](../../../../../Hoshino-Backend/src/services/commandLoader.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 1261
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `CommandLoader` | `class` | [L32-L1258](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L32-L1258) | `export class CommandLoader {` |
| `CommandLoader.constructor` | `method` | [L51-L51](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L51-L51) | `private constructor() {}` |
| `CommandLoader.getInstance` | `method` | [L53-L58](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L53-L58) | `public static getInstance(): CommandLoader {` |
| `CommandLoader.init` | `method` | [L121-L144](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L121-L144) | Dynamically loads all commands from src/commands directory. |
| `CommandLoader.loadCommandsFromDir` | `method` | [L146-L183](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L146-L183) | `private async loadCommandsFromDir(dir: string): Promise<void> {` |
| `CommandLoader.getAllCommands` | `method` | [L188-L194](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L188-L194) | Gets all unique loaded commands. |
| `CommandLoader.getCommand` | `method` | [L199-L201](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L199-L201) | Looks up a registered command by any of its trigger names. |
