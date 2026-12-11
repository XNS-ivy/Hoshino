---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/repositories/command.repository.ts`

**Source**: [command.repository.ts](../../../../../Hoshino-Backend/src/repositories/command.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 756
- **Symbols**: 14

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `toPgTextArrayLiteral` | `function` | [L7-L14](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L7-L14) | Serializes a string array into a PostgreSQL 'TEXT[]' literal (e.g., '{}' or '{"a","b"}'). Bun.SQL serializes bare empty JS arrays as '""', which PostgreSQL rejects as malformed. |
| `GroupSettings` | `interface` | [L16-L33](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L16-L33) | `export interface GroupSettings {` |
| `GroupCommandRecord` | `interface` | [L35-L39](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L35-L39) | `export interface GroupCommandRecord {` |
| `OwnerRecord` | `interface` | [L41-L46](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L41-L46) | `export interface OwnerRecord {` |
| `BlacklistRecord` | `interface` | [L48-L53](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L48-L53) | `export interface BlacklistRecord {` |
| `AutoDeleteRecord` | `interface` | [L55-L61](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L55-L61) | `export interface AutoDeleteRecord {` |
| `CommandToggleRecord` | `interface` | [L63-L66](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L63-L66) | `export interface CommandToggleRecord {` |
| `CommandRepository` | `class` | [L68-L753](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L68-L753) | `export class CommandRepository {` |
| `CommandRepository.constructor` | `method` | [L71-L71](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L71-L71) | `private constructor() {}` |
| `CommandRepository.getInstance` | `method` | [L73-L78](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L73-L78) | `public static getInstance(): CommandRepository {` |
| `CommandRepository.normalizeJid` | `method` | [L83-L116](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L83-L116) | Normalizes JID string to prevent comparison mismatches (removes leading '@', device IDs, agent suffixes, and normalizes domain). |
| `CommandRepository.getOwners` | `method` | [L193-L201](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L193-L201) | Fetches all owners for an agent. |
| `CommandRepository.getBlacklist` | `method` | [L254-L262](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L254-L262) | Fetches all blacklisted users for an agent. |
| `CommandRepository.getAllGroupSettings` | `method` | [L437-L473](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L437-L473) | Fetches all group settings and known group chats for an agent. |
