---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/repositories/gacha.repository.ts`

**Source**: [gacha.repository.ts](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 1945
- **Symbols**: 18

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `AgentBlueArchiveSettings` | `interface` | [L5-L31](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L5-L31) | `export interface AgentBlueArchiveSettings {` |
| `SenseiProfile` | `interface` | [L61-L78](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L61-L78) | `export interface SenseiProfile {` |
| `SenseiStudentItem` | `interface` | [L80-L98](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L80-L98) | `export interface SenseiStudentItem {` |
| `SenseiInventoryItem` | `interface` | [L100-L109](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L100-L109) | `export interface SenseiInventoryItem {` |
| `SenseiRaidRecord` | `interface` | [L111-L121](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L111-L121) | `export interface SenseiRaidRecord {` |
| `ELEPH_CONFIG` | `export` | [L123-L132](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L123-L132) | `export const ELEPH_CONFIG = {` |
| `ElephSummaryItem` | `interface` | [L134-L142](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L134-L142) | `export interface ElephSummaryItem {` |
| `ElephSummary` | `interface` | [L144-L154](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L144-L154) | `export interface ElephSummary {` |
| `ClaimElephResult` | `interface` | [L156-L169](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L156-L169) | `export interface ClaimElephResult {` |
| `GachaRepository` | `class` | [L171-L1942](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L171-L1942) | `export class GachaRepository {` |
| `GachaRepository.constructor` | `method` | [L175-L175](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L175-L175) | `private constructor() {}` |
| `GachaRepository.getInstance` | `method` | [L177-L182](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L177-L182) | `public static getInstance(): GachaRepository {` |
| `GachaRepository.normalizeJid` | `method` | [L344-L362](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L344-L362) | Normalizes JID string to prevent comparison and database key mismatches. |
| `GachaRepository.deduplicateProfiles` | `method` | [L586-L713](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L586-L713) | Deduplicates Sensei profiles for an agent, merging duplicate entries into a single canonical row. |
| `GachaRepository.parseIntArray` | `method` | [L715-L737](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L715-L737) | `private parseIntArray(val: unknown): number[] {` |
| `GachaRepository.mapProfileRow` | `method` | [L739-L753](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L739-L753) | `private mapProfileRow(raw: Record<string, unknown>): SenseiProfile {` |
| `GachaRepository.getAllProfiles` | `method` | [L1138-L1165](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L1138-L1165) | Fetches all Sensei profiles for an agent. |
| `GachaRepository.deleteProfile` | `method` | [L1221-L1228](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L1221-L1228) | Deletes a Sensei profile, roster, inventory, raid records, and bonds from database. |
