---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/repositories/command.repository.ts`

**Source**: [command.repository.ts](../../../../../Hoshino-Backend/src/repositories/command.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 983
- **Symbols**: 18

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `toPgTextArrayLiteral` | `function` | [L7-L14](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L7-L14) | Serializes a string array into a PostgreSQL 'TEXT[]' literal (e.g., '{}' or '{"a","b"}'). Bun.SQL serializes bare empty JS arrays as '""', which PostgreSQL rejects as malformed. |
| `AiCmdSnapshotState` | `type` | [L16-L53](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L16-L53) | `export type AiCmdSnapshotState = "enabled" \| "disabled" \| "absent"` |
| `AiCmdSnapshot` | `type` | [L17-L53](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L17-L53) | `export type AiCmdSnapshot = Record<string, AiCmdSnapshotState>` |
| `AI_PRIMARY_COMMANDS` | `export` | [L19-L53](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L19-L53) | `export const AI_PRIMARY_COMMANDS = ["ai", "hoshino"] as const` |
| `AI_AUTO_DISABLED_COMMANDS` | `export` | [L20-L53](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L20-L53) | `export const AI_AUTO_DISABLED_COMMANDS = [` |
| `GroupSettings` | `interface` | [L31-L53](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L31-L53) | `export interface GroupSettings {` |
| `GroupCommandRecord` | `interface` | [L55-L59](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L55-L59) | `export interface GroupCommandRecord {` |
| `OwnerRecord` | `interface` | [L61-L66](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L61-L66) | `export interface OwnerRecord {` |
| `BlacklistRecord` | `interface` | [L68-L73](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L68-L73) | `export interface BlacklistRecord {` |
| `AutoDeleteRecord` | `interface` | [L75-L81](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L75-L81) | `export interface AutoDeleteRecord {` |
| `CommandToggleRecord` | `interface` | [L83-L86](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L83-L86) | `export interface CommandToggleRecord {` |
| `CommandRepository` | `class` | [L88-L980](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L88-L980) | `export class CommandRepository {` |
| `CommandRepository.constructor` | `method` | [L91-L91](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L91-L91) | `private constructor() {}` |
| `CommandRepository.getInstance` | `method` | [L93-L98](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L93-L98) | `public static getInstance(): CommandRepository {` |
| `CommandRepository.normalizeJid` | `method` | [L103-L136](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L103-L136) | Normalizes JID string to prevent comparison mismatches (removes leading '@', device IDs, agent suffixes, and normalizes domain). |
| `CommandRepository.getOwners` | `method` | [L213-L221](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L213-L221) | Fetches all owners for an agent. |
| `CommandRepository.getBlacklist` | `method` | [L274-L282](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L274-L282) | Fetches all blacklisted users for an agent. |
| `CommandRepository.getAllGroupSettings` | `method` | [L467-L508](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L467-L508) | Fetches all group settings and known group chats for an agent. |
