---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/utils/tiktok.ts`

**Source**: [tiktok.ts](../../../../../Hoshino-Backend/src/utils/tiktok.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 226
- **Symbols**: 6

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `TikTokAuthor` | `interface` | [L3-L7](../../../../../Hoshino-Backend/src/utils/tiktok.ts#L3-L7) | `export interface TikTokAuthor {` |
| `TikTokResult` | `interface` | [L9-L27](../../../../../Hoshino-Backend/src/utils/tiktok.ts#L9-L27) | `export interface TikTokResult {` |
| `isValidTikTokUrl` | `function` | [L35-L37](../../../../../Hoshino-Backend/src/utils/tiktok.ts#L35-L37) | Checks if the given string is a valid TikTok URL. |
| `formatTikTokCount` | `function` | [L42-L54](../../../../../Hoshino-Backend/src/utils/tiktok.ts#L42-L54) | Formats view count / numbers into human-readable string (e.g. 1.2M, 450K). |
| `sanitizeFileName` | `function` | [L59-L64](../../../../../Hoshino-Backend/src/utils/tiktok.ts#L59-L64) | Sanitizes a title for use in filenames. |
| `downloadTikTokMedia` | `function` | [L69-L225](../../../../../Hoshino-Backend/src/utils/tiktok.ts#L69-L225) | Downloads TikTok video (no watermark), audio MP3, or photo slides. |
