---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/utils/facebook.ts`

**Source**: [facebook.ts](../../../../../Hoshino-Backend/src/utils/facebook.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 672
- **Symbols**: 13

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `FacebookMediaResult` | `interface` | [L16-L27](../../../../../Hoshino-Backend/src/utils/facebook.ts#L16-L27) | `export interface FacebookMediaResult {` |
| `isValidFacebookUrl` | `function` | [L58-L60](../../../../../Hoshino-Backend/src/utils/facebook.ts#L58-L60) | Validates whether the given string is a valid Facebook video, reel, or photo link. |
| `isFacebookPhotoUrl` | `function` | [L65-L73](../../../../../Hoshino-Backend/src/utils/facebook.ts#L65-L73) | Checks if the Facebook URL explicitly targets a photo / album permalink. |
| `isFacebookPlaceholderImageUrl` | `function` | [L78-L129](../../../../../Hoshino-Backend/src/utils/facebook.ts#L78-L129) | Identifies static Facebook UI icons, logos, sprites, and placeholder images so they are never sent as post media. |
| `isTrustedFacebookPhotoHost` | `function` | [L131-L144](../../../../../Hoshino-Backend/src/utils/facebook.ts#L131-L144) | `function isTrustedFacebookPhotoHost(rawUrl: string): boolean {` |
| `decodeHtmlAndJsonUrl` | `function` | [L146-L155](../../../../../Hoshino-Backend/src/utils/facebook.ts#L146-L155) | `function decodeHtmlAndJsonUrl(raw: string): string {` |
| `extractMetaContent` | `function` | [L157-L179](../../../../../Hoshino-Backend/src/utils/facebook.ts#L157-L179) | `function extractMetaContent(html: string, keys: string[]): string \| undefined {` |
| `extractAllMetaContents` | `function` | [L181-L206](../../../../../Hoshino-Backend/src/utils/facebook.ts#L181-L206) | `function extractAllMetaContents(html: string, keys: string[]): string[] {` |
| `deduplicateFacebookPhotoUrls` | `function` | [L208-L236](../../../../../Hoshino-Backend/src/utils/facebook.ts#L208-L236) | `function deduplicateFacebookPhotoUrls(candidates: string[]): string[] {` |
| `extractFacebookPhotoCandidatesFromHtml` | `function` | [L241-L244](../../../../../Hoshino-Backend/src/utils/facebook.ts#L241-L244) | Extracts non-placeholder Facebook photo URLs and post metadata from server-rendered HTML/OpenGraph markup. |
| `fetchValidatedFacebookImage` | `function` | [L290-L293](../../../../../Hoshino-Backend/src/utils/facebook.ts#L290-L293) | `async function fetchValidatedFacebookImage(` |
| `extractFacebookPhotos` | `function` | [L337-L530](../../../../../Hoshino-Backend/src/utils/facebook.ts#L337-L530) | `async function extractFacebookPhotos(` |
| `downloadFacebookMedia` | `function` | [L535-L668](../../../../../Hoshino-Backend/src/utils/facebook.ts#L535-L668) | Downloads a public Facebook video, reel, or photo into a buffer with automated routing. |
