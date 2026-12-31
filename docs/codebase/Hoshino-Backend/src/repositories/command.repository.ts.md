---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-31
---

# `Hoshino-Backend/src/repositories/command.repository.ts`

**Source**: [command.repository.ts](../../../../../Hoshino-Backend/src/repositories/command.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 973
- **Symbols**: 18

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `toPgTextArrayLiteral` | `function` | [L7-L14](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L7-L14) | Serializes a string array into a PostgreSQL 'TEXT[]' literal (e.g., '{}' or '{"a","b"}'). Bun.SQL serializes bare empty JS arrays as '""', which PostgreSQL rejects as malformed. |
| `AiCmdSnapshotState` | `type` | [L16-L52](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L16-L52) | `export type AiCmdSnapshotState = "enabled" \| "disabled" \| "absent"` |
| `AiCmdSnapshot` | `type` | [L17-L52](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L17-L52) | `export type AiCmdSnapshot = Record<string, AiCmdSnapshotState>` |
| `AI_PRIMARY_COMMANDS` | `export` | [L19-L52](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L19-L52) | `export const AI_PRIMARY_COMMANDS = ["ai", "hoshino"] as const` |
| `AI_AUTO_DISABLED_COMMANDS` | `export` | [L20-L52](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L20-L52) | `export const AI_AUTO_DISABLED_COMMANDS = [` |
| `GroupSettings` | `interface` | [L31-L52](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L31-L52) | `export interface GroupSettings {` |
| `GroupCommandRecord` | `interface` | [L54-L58](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L54-L58) | `export interface GroupCommandRecord {` |
| `OwnerRecord` | `interface` | [L60-L65](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L60-L65) | `export interface OwnerRecord {` |
| `BlacklistRecord` | `interface` | [L67-L72](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L67-L72) | `export interface BlacklistRecord {` |
| `AutoDeleteRecord` | `interface` | [L74-L80](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L74-L80) | `export interface AutoDeleteRecord {` |
| `CommandToggleRecord` | `interface` | [L82-L85](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L82-L85) | `export interface CommandToggleRecord {` |
| `CommandRepository` | `class` | [L87-L970](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L87-L970) | `export class CommandRepository {` |
| `CommandRepository.constructor` | `method` | [L90-L90](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L90-L90) | `private constructor() {}` |
| `CommandRepository.getInstance` | `method` | [L92-L97](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L92-L97) | `public static getInstance(): CommandRepository {` |
| `CommandRepository.normalizeJid` | `method` | [L102-L135](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L102-L135) | Normalizes JID string to prevent comparison mismatches (removes leading '@', device IDs, agent suffixes, and normalizes domain). |
| `CommandRepository.getOwners` | `method` | [L212-L220](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L212-L220) | Fetches all owners for an agent. |
| `CommandRepository.getBlacklist` | `method` | [L273-L281](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L273-L281) | Fetches all blacklisted users for an agent. |
| `CommandRepository.getAllGroupSettings` | `method` | [L464-L504](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L464-L504) | Fetches all group settings and known group chats for an agent. |
