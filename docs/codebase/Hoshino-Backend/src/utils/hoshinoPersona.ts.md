---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-31
---

# `Hoshino-Backend/src/utils/hoshinoPersona.ts`

**Source**: [hoshinoPersona.ts](../../../../../Hoshino-Backend/src/utils/hoshinoPersona.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 403
- **Symbols**: 11

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `HoshinoReplyMode` | `type` | [L3-L12](../../../../../Hoshino-Backend/src/utils/hoshinoPersona.ts#L3-L12) | `export type HoshinoReplyMode = "concise" \| "normal"` |
| `SignatureNoiseEntry` | `interface` | [L5-L12](../../../../../Hoshino-Backend/src/utils/hoshinoPersona.ts#L5-L12) | `export interface SignatureNoiseEntry {` |
| `HOSHINO_SIGNATURE_NOISES` | `export` | [L14-L22](../../../../../Hoshino-Backend/src/utils/hoshinoPersona.ts#L14-L22) | `export const HOSHINO_SIGNATURE_NOISES: readonly SignatureNoiseEntry[] = [` |
| `TimeEnvironmentInfo` | `interface` | [L124-L130](../../../../../Hoshino-Backend/src/utils/hoshinoPersona.ts#L124-L130) | `export interface TimeEnvironmentInfo {` |
| `resolveTimeEnvironment` | `function` | [L136-L213](../../../../../Hoshino-Backend/src/utils/hoshinoPersona.ts#L136-L213) | Formats the current timestamp in the configured IANA timezone and derives Hoshino's natural phase-of-day vibe hint (safe fallback to Asia/Jakarta). |
| `getRecentSignatures` | `function` | [L218-L220](../../../../../Hoshino-Backend/src/utils/hoshinoPersona.ts#L218-L220) | Returns the last few signature noises used in a chat scope for anti-repetition hints. |
| `detectSignatureInText` | `function` | [L225-L243](../../../../../Hoshino-Backend/src/utils/hoshinoPersona.ts#L225-L243) | Detects which curated signature noise phrase (if any) appears inside a generated reply. |
| `recordUsedSignature` | `function` | [L248-L260](../../../../../Hoshino-Backend/src/utils/hoshinoPersona.ts#L248-L260) | Records a used signature noise phrase into a bounded ring buffer per chat scope. |
| `clearRecentSignatures` | `function` | [L265-L271](../../../../../Hoshino-Backend/src/utils/hoshinoPersona.ts#L265-L271) | Clears recorded signature history (useful in tests or memory reset). |
| `HoshinoPersonaPromptOptions` | `interface` | [L273-L285](../../../../../Hoshino-Backend/src/utils/hoshinoPersona.ts#L273-L285) | `export interface HoshinoPersonaPromptOptions {` |
| `buildHoshinoPersonaInstruction` | `function` | [L292-L402](../../../../../Hoshino-Backend/src/utils/hoshinoPersona.ts#L292-L402) | Builds the full-throttle Takanashi Hoshino system instruction with curated signature noises, anti-repetition guardrails, tone safety for heavy topics, concise WhatsApp formatting rules, and strict quoted-context boundaries. |
