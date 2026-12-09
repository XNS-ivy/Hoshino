---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/commands/bluearchive/raid.ts`

**Source**: [raid.ts](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 707
- **Symbols**: 8

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `SchaleRaidBoss` | `interface` | [L19-L28](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L19-L28) | `export interface SchaleRaidBoss {` |
| `RaidDifficultyConfig` | `interface` | [L30-L39](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L30-L39) | `interface RaidDifficultyConfig {` |
| `getRaidBosses` | `function` | [L120-L156](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L120-L156) | `export async function getRaidBosses(): Promise<SchaleRaidBoss[]> {` |
| `getRecommendedCounter` | `function` | [L162-L175](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L162-L175) | `export function getRecommendedCounter(armorType: string): string {` |
| `getActiveWeeklyBoss` | `function` | [L177-L192](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L177-L192) | `export function getActiveWeeklyBoss(bosses: SchaleRaidBoss[]): SchaleRaidBoss {` |
| `generateSmartMaterialDrops` | `function` | [L197-L201](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L197-L201) | Generates smart, relevant SchaleDB material drops tailored to the students in Sensei's squad! |
| `command` | `command` | [L312-L699](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L312-L699) | `const command: ICommand = {` |
| `rawDmgWithVariance` | `function` | [L701-L704](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L701-L704) | `function rawDmgWithVariance(base: number): number {` |
