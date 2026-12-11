---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/commands/bluearchive/raid.ts`

**Source**: [raid.ts](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 763
- **Symbols**: 8

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `SchaleRaidBoss` | `interface` | [L20-L29](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L20-L29) | `export interface SchaleRaidBoss {` |
| `RaidDifficultyConfig` | `interface` | [L31-L40](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L31-L40) | `interface RaidDifficultyConfig {` |
| `getRaidBosses` | `function` | [L121-L157](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L121-L157) | `export async function getRaidBosses(): Promise<SchaleRaidBoss[]> {` |
| `getRecommendedCounter` | `function` | [L163-L176](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L163-L176) | `export function getRecommendedCounter(armorType: string): string {` |
| `getActiveWeeklyBoss` | `function` | [L178-L193](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L178-L193) | `export function getActiveWeeklyBoss(bosses: SchaleRaidBoss[]): SchaleRaidBoss {` |
| `generateSmartMaterialDrops` | `function` | [L198-L202](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L198-L202) | Generates smart, relevant SchaleDB material drops tailored to the students in Sensei's squad! |
| `command` | `command` | [L313-L755](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L313-L755) | `const command: ICommand = {` |
| `rawDmgWithVariance` | `function` | [L757-L760](../../../../../../Hoshino-Backend/src/commands/bluearchive/raid.ts#L757-L760) | `function rawDmgWithVariance(base: number): number {` |
