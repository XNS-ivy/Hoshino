---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-25
---

# `Hoshino-Backend/src/utils/twitter.ts`

**Source**: [twitter.ts](../../../../../Hoshino-Backend/src/utils/twitter.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 650
- **Symbols**: 18

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `TwitterMediaItem` | `interface` | [L19-L22](../../../../../Hoshino-Backend/src/utils/twitter.ts#L19-L22) | `export interface TwitterMediaItem {` |
| `TwitterMediaResult` | `interface` | [L24-L36](../../../../../Hoshino-Backend/src/utils/twitter.ts#L24-L36) | `export interface TwitterMediaResult {` |
| `isValidTwitterUrl` | `function` | [L47-L49](../../../../../Hoshino-Backend/src/utils/twitter.ts#L47-L49) | Checks if the given string is a valid Twitter / X URL. |
| `extractTwitterInfo` | `function` | [L54-L56](../../../../../Hoshino-Backend/src/utils/twitter.ts#L54-L56) | Extracts username and tweet ID from a Twitter / X URL. |
| `upscaleTwitterPhotoUrl` | `function` | [L62-L71](../../../../../Hoshino-Backend/src/utils/twitter.ts#L62-L71) | `function upscaleTwitterPhotoUrl(rawUrl: string): string {` |
| `deduplicateTwitterItems` | `function` | [L73-L92](../../../../../Hoshino-Backend/src/utils/twitter.ts#L73-L92) | `function deduplicateTwitterItems(` |
| `FxMediaVariant` | `interface` | [L94-L98](../../../../../Hoshino-Backend/src/utils/twitter.ts#L94-L98) | `interface FxMediaVariant {` |
| `FxMediaEntry` | `interface` | [L100-L105](../../../../../Hoshino-Backend/src/utils/twitter.ts#L100-L105) | `interface FxMediaEntry {` |
| `ParsedTweetPayload` | `interface` | [L107-L112](../../../../../Hoshino-Backend/src/utils/twitter.ts#L107-L112) | `export interface ParsedTweetPayload {` |
| `pickBestTwitterVideoVariant` | `function` | [L114-L125](../../../../../Hoshino-Backend/src/utils/twitter.ts#L114-L125) | `function pickBestTwitterVideoVariant(entry: FxMediaEntry): string \| undefined {` |
| `parseFxTwitterResponse` | `function` | [L130-L191](../../../../../Hoshino-Backend/src/utils/twitter.ts#L130-L191) | Normalizes FixTweet ('api.fxtwitter.com') JSON responses into ordered multi-media items. |
| `parseVxTwitterResponse` | `function` | [L196-L258](../../../../../Hoshino-Backend/src/utils/twitter.ts#L196-L258) | Normalizes VxTwitter ('api.vxtwitter.com') JSON responses into ordered multi-media items. |
| `fetchStructuredTweetMedia` | `function` | [L260-L302](../../../../../Hoshino-Backend/src/utils/twitter.ts#L260-L302) | `async function fetchStructuredTweetMedia(` |
| `resolveSingleTwitterItem` | `function` | [L304-L312](../../../../../Hoshino-Backend/src/utils/twitter.ts#L304-L312) | `async function resolveSingleTwitterItem(params: {` |
| `YtdlpTweetFormat` | `interface` | [L373-L378](../../../../../Hoshino-Backend/src/utils/twitter.ts#L373-L378) | `interface YtdlpTweetFormat {` |
| `YtdlpTweetEntry` | `interface` | [L380-L385](../../../../../Hoshino-Backend/src/utils/twitter.ts#L380-L385) | `interface YtdlpTweetEntry {` |
| `pickYtdlpVideoUrl` | `function` | [L387-L407](../../../../../Hoshino-Backend/src/utils/twitter.ts#L387-L407) | `function pickYtdlpVideoUrl(entry: YtdlpTweetEntry): string \| null {` |
| `downloadTwitterMedia` | `function` | [L412-L646](../../../../../Hoshino-Backend/src/utils/twitter.ts#L412-L646) | Downloads media from a Twitter / X post (Video, GIF, Photo, or Multi-Media Album) with automated routing. |
