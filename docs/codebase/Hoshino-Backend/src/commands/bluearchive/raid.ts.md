---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/commands/bluearchive/raid.ts`

**Source**: [raid.ts](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 764
- **Symbols**: 8

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `SchaleRaidBoss` | `interface` | [L21-L30](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L21-L30) | `export interface SchaleRaidBoss {` |
| `RaidDifficultyConfig` | `interface` | [L32-L41](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L32-L41) | `interface RaidDifficultyConfig {` |
| `getRaidBosses` | `function` | [L122-L158](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L122-L158) | `export async function getRaidBosses(): Promise<SchaleRaidBoss[]> {` |
| `getRecommendedCounter` | `function` | [L164-L177](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L164-L177) | `export function getRecommendedCounter(armorType: string): string {` |
| `getActiveWeeklyBoss` | `function` | [L179-L194](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L179-L194) | `export function getActiveWeeklyBoss(bosses: SchaleRaidBoss[]): SchaleRaidBoss {` |
| `generateSmartMaterialDrops` | `function` | [L199-L203](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L199-L203) | Generates smart, relevant SchaleDB material drops tailored to the students in Sensei's squad! |
| `command` | `command` | [L314-L756](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L314-L756) | `const command: ICommand = {` |
| `rawDmgWithVariance` | `function` | [L758-L761](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L758-L761) | `function rawDmgWithVariance(base: number): number {` |
