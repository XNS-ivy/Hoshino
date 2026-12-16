---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-16
---

# `Hoshino-Backend/src/repositories/gacha.repository.ts`

**Source**: [gacha.repository.ts](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 1939
- **Symbols**: 18

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `AgentBlueArchiveSettings` | `interface` | [L5-L30](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L5-L30) | `export interface AgentBlueArchiveSettings {` |
| `SenseiProfile` | `interface` | [L59-L76](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L59-L76) | `export interface SenseiProfile {` |
| `SenseiStudentItem` | `interface` | [L78-L96](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L78-L96) | `export interface SenseiStudentItem {` |
| `SenseiInventoryItem` | `interface` | [L98-L107](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L98-L107) | `export interface SenseiInventoryItem {` |
| `SenseiRaidRecord` | `interface` | [L109-L119](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L109-L119) | `export interface SenseiRaidRecord {` |
| `ELEPH_CONFIG` | `export` | [L121-L130](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L121-L130) | `export const ELEPH_CONFIG = {` |
| `ElephSummaryItem` | `interface` | [L132-L140](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L132-L140) | `export interface ElephSummaryItem {` |
| `ElephSummary` | `interface` | [L142-L152](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L142-L152) | `export interface ElephSummary {` |
| `ClaimElephResult` | `interface` | [L154-L167](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L154-L167) | `export interface ClaimElephResult {` |
| `GachaRepository` | `class` | [L169-L1936](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L169-L1936) | `export class GachaRepository {` |
| `GachaRepository.constructor` | `method` | [L173-L173](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L173-L173) | `private constructor() {}` |
| `GachaRepository.getInstance` | `method` | [L175-L180](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L175-L180) | `public static getInstance(): GachaRepository {` |
| `GachaRepository.normalizeJid` | `method` | [L338-L356](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L338-L356) | Normalizes JID string to prevent comparison and database key mismatches. |
| `GachaRepository.deduplicateProfiles` | `method` | [L580-L707](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L580-L707) | Deduplicates Sensei profiles for an agent, merging duplicate entries into a single canonical row. |
| `GachaRepository.parseIntArray` | `method` | [L709-L731](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L709-L731) | `private parseIntArray(val: unknown): number[] {` |
| `GachaRepository.mapProfileRow` | `method` | [L733-L747](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L733-L747) | `private mapProfileRow(raw: Record<string, unknown>): SenseiProfile {` |
| `GachaRepository.getAllProfiles` | `method` | [L1132-L1159](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L1132-L1159) | Fetches all Sensei profiles for an agent. |
| `GachaRepository.deleteProfile` | `method` | [L1215-L1222](../../../../../Hoshino-Backend/src/repositories/gacha.repository.ts#L1215-L1222) | Deletes a Sensei profile, roster, inventory, raid records, and bonds from database. |
