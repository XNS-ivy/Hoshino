---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/utils/aiProviders/types.ts`

**Source**: [types.ts](../../../../../../Hoshino-Backend/src/utils/aiProviders/types.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 160
- **Symbols**: 15

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `AiProviderType` | `type` | [L1-L28](../../../../../../Hoshino-Backend/src/utils/aiProviders/types.ts#L1-L28) | `export type AiProviderType =` |
| `AiCapability` | `type` | [L11-L28](../../../../../../Hoshino-Backend/src/utils/aiProviders/types.ts#L11-L28) | `export type AiCapability = "chat" \| "vision" \| "audio" \| "utility"` |
| `AiKeySource` | `type` | [L13-L28](../../../../../../Hoshino-Backend/src/utils/aiProviders/types.ts#L13-L28) | `export type AiKeySource = "db" \| "env" \| "none"` |
| `AiTestStatus` | `type` | [L15-L28](../../../../../../Hoshino-Backend/src/utils/aiProviders/types.ts#L15-L28) | `export type AiTestStatus = "pass" \| "warn" \| "fail"` |
| `AiSpeedTier` | `type` | [L17-L28](../../../../../../Hoshino-Backend/src/utils/aiProviders/types.ts#L17-L28) | `export type AiSpeedTier = "fast" \| "normal" \| "slow"` |
| `AiModelInfo` | `interface` | [L19-L28](../../../../../../Hoshino-Backend/src/utils/aiProviders/types.ts#L19-L28) | `export interface AiModelInfo {` |
| `AiProviderRecord` | `interface` | [L30-L51](../../../../../../Hoshino-Backend/src/utils/aiProviders/types.ts#L30-L51) | `export interface AiProviderRecord {` |
| `AiProviderPublicView` | `interface` | [L54-L79](../../../../../../Hoshino-Backend/src/utils/aiProviders/types.ts#L54-L79) | Safe public view returned to the Web Console (never includes plaintext or encrypted key bytes). |
| `AiRoutingSettings` | `interface` | [L81-L92](../../../../../../Hoshino-Backend/src/utils/aiProviders/types.ts#L81-L92) | `export interface AiRoutingSettings {` |
| `AiChatMessage` | `interface` | [L94-L97](../../../../../../Hoshino-Backend/src/utils/aiProviders/types.ts#L94-L97) | `export interface AiChatMessage {` |
| `AiCompletionRequest` | `interface` | [L99-L106](../../../../../../Hoshino-Backend/src/utils/aiProviders/types.ts#L99-L106) | `export interface AiCompletionRequest {` |
| `AiCompletionResult` | `interface` | [L108-L118](../../../../../../Hoshino-Backend/src/utils/aiProviders/types.ts#L108-L118) | `export interface AiCompletionResult {` |
| `AiQualityCheckItem` | `interface` | [L120-L127](../../../../../../Hoshino-Backend/src/utils/aiProviders/types.ts#L120-L127) | `export interface AiQualityCheckItem {` |
| `AiQualityReport` | `interface` | [L129-L144](../../../../../../Hoshino-Backend/src/utils/aiProviders/types.ts#L129-L144) | `export interface AiQualityReport {` |
| `AiCompareEntry` | `interface` | [L146-L159](../../../../../../Hoshino-Backend/src/utils/aiProviders/types.ts#L146-L159) | `export interface AiCompareEntry {` |
