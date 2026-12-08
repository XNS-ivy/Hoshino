---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/repositories/command.repository.ts`

**Source**: [command.repository.ts](../../../../../Hoshino-Backend/src/repositories/command.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 750
- **Symbols**: 13

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `GroupSettings` | `interface` | [L3-L21](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L3-L21) | `export interface GroupSettings {` |
| `GroupCommandRecord` | `interface` | [L23-L27](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L23-L27) | `export interface GroupCommandRecord {` |
| `OwnerRecord` | `interface` | [L29-L34](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L29-L34) | `export interface OwnerRecord {` |
| `BlacklistRecord` | `interface` | [L36-L41](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L36-L41) | `export interface BlacklistRecord {` |
| `AutoDeleteRecord` | `interface` | [L43-L49](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L43-L49) | `export interface AutoDeleteRecord {` |
| `CommandToggleRecord` | `interface` | [L51-L54](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L51-L54) | `export interface CommandToggleRecord {` |
| `CommandRepository` | `class` | [L56-L747](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L56-L747) | `export class CommandRepository {` |
| `CommandRepository.constructor` | `method` | [L59-L59](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L59-L59) | `private constructor() {}` |
| `CommandRepository.getInstance` | `method` | [L61-L66](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L61-L66) | `public static getInstance(): CommandRepository {` |
| `CommandRepository.normalizeJid` | `method` | [L71-L104](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L71-L104) | Normalizes JID string to prevent comparison mismatches (removes leading '@', device IDs, agent suffixes, and normalizes domain). |
| `CommandRepository.getOwners` | `method` | [L181-L189](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L181-L189) | Fetches all owners for an agent. |
| `CommandRepository.getBlacklist` | `method` | [L242-L250](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L242-L250) | Fetches all blacklisted users for an agent. |
| `CommandRepository.getAllGroupSettings` | `method` | [L427-L464](../../../../../Hoshino-Backend/src/repositories/command.repository.ts#L427-L464) | Fetches all group settings and known group chats for an agent. |
