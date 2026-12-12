---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/repositories/gacha.repository.ts`

**Source**: [gacha.repository.ts](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 1923
- **Symbols**: 19

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `AgentBlueArchiveSettings` | `interface` | [L5-L30](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L5-L30) | `export interface AgentBlueArchiveSettings {` |
| `DEFAULT_BLUEARCHIVE_SETTINGS` | `export` | [L32-L54](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L32-L54) | `export const DEFAULT_BLUEARCHIVE_SETTINGS: Omit<AgentBlueArchiveSettings, "agentId"> = {` |
| `SenseiProfile` | `interface` | [L56-L73](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L56-L73) | `export interface SenseiProfile {` |
| `SenseiStudentItem` | `interface` | [L75-L93](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L75-L93) | `export interface SenseiStudentItem {` |
| `SenseiInventoryItem` | `interface` | [L95-L104](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L95-L104) | `export interface SenseiInventoryItem {` |
| `SenseiRaidRecord` | `interface` | [L106-L116](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L106-L116) | `export interface SenseiRaidRecord {` |
| `ELEPH_CONFIG` | `export` | [L118-L127](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L118-L127) | `export const ELEPH_CONFIG = {` |
| `ElephSummaryItem` | `interface` | [L129-L137](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L129-L137) | `export interface ElephSummaryItem {` |
| `ElephSummary` | `interface` | [L139-L149](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L139-L149) | `export interface ElephSummary {` |
| `ClaimElephResult` | `interface` | [L151-L164](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L151-L164) | `export interface ClaimElephResult {` |
| `GachaRepository` | `class` | [L166-L1920](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L166-L1920) | `export class GachaRepository {` |
| `GachaRepository.constructor` | `method` | [L170-L170](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L170-L170) | `private constructor() {}` |
| `GachaRepository.getInstance` | `method` | [L172-L177](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L172-L177) | `public static getInstance(): GachaRepository {` |
| `GachaRepository.normalizeJid` | `method` | [L335-L353](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L335-L353) | Normalizes JID string to prevent comparison and database key mismatches. |
| `GachaRepository.deduplicateProfiles` | `method` | [L577-L704](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L577-L704) | Deduplicates Sensei profiles for an agent, merging duplicate entries into a single canonical row. |
| `GachaRepository.parseIntArray` | `method` | [L706-L725](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L706-L725) | `private parseIntArray(val: unknown): number[] {` |
| `GachaRepository.mapProfileRow` | `method` | [L727-L741](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L727-L741) | `private mapProfileRow(raw: Record<string, unknown>): SenseiProfile {` |
| `GachaRepository.getAllProfiles` | `method` | [L1126-L1153](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L1126-L1153) | Fetches all Sensei profiles for an agent. |
| `GachaRepository.deleteProfile` | `method` | [L1209-L1216](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L1209-L1216) | Deletes a Sensei profile, roster, inventory, raid records, and bonds from database. |
