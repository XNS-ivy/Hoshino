---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/repositories/momo.repository.ts`

**Source**: [momo.repository.ts](../../../../../Hoshino-Backend/src/repositories/momo.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 229
- **Symbols**: 10

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `SenseiBond` | `interface` | [L5-L16](../../../../../Hoshino-Backend/src/repositories/momo.repository.ts#L5-L16) | `export interface SenseiBond {` |
| `MomoDialogueChoice` | `interface` | [L18-L24](../../../../../Hoshino-Backend/src/repositories/momo.repository.ts#L18-L24) | `export interface MomoDialogueChoice {` |
| `MomoDialogue` | `interface` | [L26-L35](../../../../../Hoshino-Backend/src/repositories/momo.repository.ts#L26-L35) | `export interface MomoDialogue {` |
| `MomoSession` | `interface` | [L37-L42](../../../../../Hoshino-Backend/src/repositories/momo.repository.ts#L37-L42) | `export interface MomoSession {` |
| `MomoRepository` | `class` | [L46-L226](../../../../../Hoshino-Backend/src/repositories/momo.repository.ts#L46-L226) | `export class MomoRepository {` |
| `MomoRepository.constructor` | `method` | [L49-L49](../../../../../Hoshino-Backend/src/repositories/momo.repository.ts#L49-L49) | `private constructor() {}` |
| `MomoRepository.getInstance` | `method` | [L51-L56](../../../../../Hoshino-Backend/src/repositories/momo.repository.ts#L51-L56) | `public static getInstance(): MomoRepository {` |
| `MomoRepository.getRequiredExp` | `method` | [L61-L64](../../../../../Hoshino-Backend/src/repositories/momo.repository.ts#L61-L64) | Calculates required EXP to reach the next bond level. |
| `MomoRepository.getSession` | `method` | [L219-L221](../../../../../Hoshino-Backend/src/repositories/momo.repository.ts#L219-L221) | `public getSession(agentId: string, userJid: string): MomoSession \| null {` |
| `MomoRepository.clearSession` | `method` | [L223-L225](../../../../../Hoshino-Backend/src/repositories/momo.repository.ts#L223-L225) | `public clearSession(agentId: string, userJid: string): void {` |
