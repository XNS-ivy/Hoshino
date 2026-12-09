---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/utils/facebook.ts`

**Source**: [facebook.ts](../../../../../Hoshino-Backend/src/utils/facebook.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 255
- **Symbols**: 4

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `FacebookMediaResult` | `interface` | [L12-L22](../../../../../Hoshino-Backend/src/utils/facebook.ts#L12-L22) | `export interface FacebookMediaResult {` |
| `isValidFacebookUrl` | `function` | [L30-L32](../../../../../Hoshino-Backend/src/utils/facebook.ts#L30-L32) | Validates whether the given string is a valid Facebook video, reel, or photo link. |
| `isFacebookPhotoUrl` | `function` | [L37-L45](../../../../../Hoshino-Backend/src/utils/facebook.ts#L37-L45) | Checks if the Facebook URL is specifically a photo link. |
| `downloadFacebookMedia` | `function` | [L50-L251](../../../../../Hoshino-Backend/src/utils/facebook.ts#L50-L251) | Downloads a public Facebook video, reel, or photo into a buffer with automated routing. |
