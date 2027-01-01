---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/services/birthdayClaimService.ts`

**Source**: [birthdayClaimService.ts](../../../../../Hoshino-Backend/src/services/birthdayClaimService.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 265
- **Symbols**: 6

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ClaimBatchEntry` | `interface` | [L20-L25](../../../../../Hoshino-Backend/src/services/birthdayClaimService.ts#L20-L25) | `export interface ClaimBatchEntry {` |
| `ClaimBatchResult` | `interface` | [L27-L33](../../../../../Hoshino-Backend/src/services/birthdayClaimService.ts#L27-L33) | `export interface ClaimBatchResult {` |
| `getTodayBirthdaySnapshot` | `function` | [L38-L50](../../../../../Hoshino-Backend/src/services/birthdayClaimService.ts#L38-L50) | Resolves today's birthday character list and ISO day key in the agent's configured timezone. |
| `claimBirthdayCharacters` | `function` | [L71-L78](../../../../../Hoshino-Backend/src/services/birthdayClaimService.ts#L71-L78) | Executes atomic ownership-verified birthday Pyroxene claims for 1 or more birthday students. Shared across interactive quick-reply button taps, '.birthdayclaim' command, and passive chat wishes. |
| `formatBirthdayClaimReply` | `function` | [L149-L192](../../../../../Hoshino-Backend/src/services/birthdayClaimService.ts#L149-L192) | Formats a concise, celebratory reply summarizing 1 or multiple birthday claim outcomes. |
| `maybeHandlePassiveBirthdayWish` | `function` | [L198-L209](../../../../../Hoshino-Backend/src/services/birthdayClaimService.ts#L198-L209) | Lightweight passive listener invoked from 'commandLoader' on non-prefix group messages. Fast-exits with a single regex test before touching SchaleDB or PostgreSQL. |
