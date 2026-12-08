---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/repositories/command.repository.ts`

**Source**: [command.repository.ts](../../../../../Hoshino-Backend/src/repositories/command.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 764
- **Symbols**: 14

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `toPgTextArrayLiteral` | `function` | [L7-L14](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L7-L14) | Serializes a string array into a PostgreSQL 'TEXT[]' literal (e.g., '{}' or '{"a","b"}'). Bun.SQL serializes bare empty JS arrays as '""', which PostgreSQL rejects as malformed. |
| `GroupSettings` | `interface` | [L16-L34](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L16-L34) | `export interface GroupSettings {` |
| `GroupCommandRecord` | `interface` | [L36-L40](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L36-L40) | `export interface GroupCommandRecord {` |
| `OwnerRecord` | `interface` | [L42-L47](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L42-L47) | `export interface OwnerRecord {` |
| `BlacklistRecord` | `interface` | [L49-L54](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L49-L54) | `export interface BlacklistRecord {` |
| `AutoDeleteRecord` | `interface` | [L56-L62](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L56-L62) | `export interface AutoDeleteRecord {` |
| `CommandToggleRecord` | `interface` | [L64-L67](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L64-L67) | `export interface CommandToggleRecord {` |
| `CommandRepository` | `class` | [L69-L761](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L69-L761) | `export class CommandRepository {` |
| `CommandRepository.constructor` | `method` | [L72-L72](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L72-L72) | `private constructor() {}` |
| `CommandRepository.getInstance` | `method` | [L74-L79](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L74-L79) | `public static getInstance(): CommandRepository {` |
| `CommandRepository.normalizeJid` | `method` | [L84-L117](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L84-L117) | Normalizes JID string to prevent comparison mismatches (removes leading '@', device IDs, agent suffixes, and normalizes domain). |
| `CommandRepository.getOwners` | `method` | [L194-L202](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L194-L202) | Fetches all owners for an agent. |
| `CommandRepository.getBlacklist` | `method` | [L255-L263](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L255-L263) | Fetches all blacklisted users for an agent. |
| `CommandRepository.getAllGroupSettings` | `method` | [L440-L477](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L440-L477) | Fetches all group settings and known group chats for an agent. |
