---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/services/commandLoader.ts`

**Source**: [commandLoader.ts](../../../../../Hoshino-Backend/src/services/commandLoader.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 1142
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `CommandLoader` | `class` | [L28-L1139](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L28-L1139) | `export class CommandLoader {` |
| `CommandLoader.constructor` | `method` | [L44-L44](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L44-L44) | `private constructor() {}` |
| `CommandLoader.getInstance` | `method` | [L46-L51](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L46-L51) | `public static getInstance(): CommandLoader {` |
| `CommandLoader.init` | `method` | [L94-L109](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L94-L109) | Dynamically loads all commands from src/commands directory. |
| `CommandLoader.loadCommandsFromDir` | `method` | [L111-L148](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L111-L148) | `private async loadCommandsFromDir(dir: string): Promise<void> {` |
| `CommandLoader.getAllCommands` | `method` | [L153-L159](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L153-L159) | Gets all unique loaded commands. |
| `CommandLoader.getCommand` | `method` | [L164-L166](../../../../../Hoshino-Backend/src/services/commandLoader.ts#L164-L166) | Looks up a registered command by any of its trigger names. |
