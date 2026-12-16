---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-16
---

# `Hoshino-Backend/src/utils/facebook.ts`

**Source**: [facebook.ts](../../../../../Hoshino-Backend/src/utils/facebook.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 676
- **Symbols**: 13

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `FacebookMediaResult` | `interface` | [L16-L27](../../../../../Hoshino-Backend/src/utils/facebook.ts#L16-L27) | `export interface FacebookMediaResult {` |
| `isValidFacebookUrl` | `function` | [L58-L60](../../../../../Hoshino-Backend/src/utils/facebook.ts#L58-L60) | Validates whether the given string is a valid Facebook video, reel, or photo link. |
| `isFacebookPhotoUrl` | `function` | [L65-L73](../../../../../Hoshino-Backend/src/utils/facebook.ts#L65-L73) | Checks if the Facebook URL explicitly targets a photo / album permalink. |
| `isFacebookPlaceholderImageUrl` | `function` | [L78-L129](../../../../../Hoshino-Backend/src/utils/facebook.ts#L78-L129) | Identifies static Facebook UI icons, logos, sprites, and placeholder images so they are never sent as post media. |
| `isTrustedFacebookPhotoHost` | `function` | [L131-L139](../../../../../Hoshino-Backend/src/utils/facebook.ts#L131-L139) | `function isTrustedFacebookPhotoHost(rawUrl: string): boolean {` |
| `decodeHtmlAndJsonUrl` | `function` | [L141-L150](../../../../../Hoshino-Backend/src/utils/facebook.ts#L141-L150) | `function decodeHtmlAndJsonUrl(raw: string): string {` |
| `extractMetaContent` | `function` | [L152-L174](../../../../../Hoshino-Backend/src/utils/facebook.ts#L152-L174) | `function extractMetaContent(html: string, keys: string[]): string \| undefined {` |
| `extractAllMetaContents` | `function` | [L176-L201](../../../../../Hoshino-Backend/src/utils/facebook.ts#L176-L201) | `function extractAllMetaContents(html: string, keys: string[]): string[] {` |
| `deduplicateFacebookPhotoUrls` | `function` | [L203-L231](../../../../../Hoshino-Backend/src/utils/facebook.ts#L203-L231) | `function deduplicateFacebookPhotoUrls(candidates: string[]): string[] {` |
| `extractFacebookPhotoCandidatesFromHtml` | `function` | [L236-L239](../../../../../Hoshino-Backend/src/utils/facebook.ts#L236-L239) | Extracts non-placeholder Facebook photo URLs and post metadata from server-rendered HTML/OpenGraph markup. |
| `fetchValidatedFacebookImage` | `function` | [L285-L288](../../../../../Hoshino-Backend/src/utils/facebook.ts#L285-L288) | `async function fetchValidatedFacebookImage(` |
| `extractFacebookPhotos` | `function` | [L332-L534](../../../../../Hoshino-Backend/src/utils/facebook.ts#L332-L534) | `async function extractFacebookPhotos(` |
| `downloadFacebookMedia` | `function` | [L539-L672](../../../../../Hoshino-Backend/src/utils/facebook.ts#L539-L672) | Downloads a public Facebook video, reel, or photo into a buffer with automated routing. |
