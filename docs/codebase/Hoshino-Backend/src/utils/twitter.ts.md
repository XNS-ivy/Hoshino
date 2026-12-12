---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/utils/twitter.ts`

**Source**: [twitter.ts](../../../../../Hoshino-Backend/src/utils/twitter.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 658
- **Symbols**: 18

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `TwitterMediaItem` | `interface` | [L19-L22](../../../../../Hoshino-Backend/src/utils/twitter.ts#L19-L22) | `export interface TwitterMediaItem {` |
| `TwitterMediaResult` | `interface` | [L24-L36](../../../../../Hoshino-Backend/src/utils/twitter.ts#L24-L36) | `export interface TwitterMediaResult {` |
| `isValidTwitterUrl` | `function` | [L47-L49](../../../../../Hoshino-Backend/src/utils/twitter.ts#L47-L49) | Checks if the given string is a valid Twitter / X URL. |
| `extractTwitterInfo` | `function` | [L54-L56](../../../../../Hoshino-Backend/src/utils/twitter.ts#L54-L56) | Extracts username and tweet ID from a Twitter / X URL. |
| `upscaleTwitterPhotoUrl` | `function` | [L62-L71](../../../../../Hoshino-Backend/src/utils/twitter.ts#L62-L71) | `function upscaleTwitterPhotoUrl(rawUrl: string): string {` |
| `deduplicateTwitterItems` | `function` | [L73-L94](../../../../../Hoshino-Backend/src/utils/twitter.ts#L73-L94) | `function deduplicateTwitterItems(` |
| `FxMediaVariant` | `interface` | [L96-L100](../../../../../Hoshino-Backend/src/utils/twitter.ts#L96-L100) | `interface FxMediaVariant {` |
| `FxMediaEntry` | `interface` | [L102-L107](../../../../../Hoshino-Backend/src/utils/twitter.ts#L102-L107) | `interface FxMediaEntry {` |
| `ParsedTweetPayload` | `interface` | [L109-L114](../../../../../Hoshino-Backend/src/utils/twitter.ts#L109-L114) | `export interface ParsedTweetPayload {` |
| `pickBestTwitterVideoVariant` | `function` | [L116-L127](../../../../../Hoshino-Backend/src/utils/twitter.ts#L116-L127) | `function pickBestTwitterVideoVariant(entry: FxMediaEntry): string \| undefined {` |
| `parseFxTwitterResponse` | `function` | [L132-L189](../../../../../Hoshino-Backend/src/utils/twitter.ts#L132-L189) | Normalizes FixTweet ('api.fxtwitter.com') JSON responses into ordered multi-media items. |
| `parseVxTwitterResponse` | `function` | [L194-L256](../../../../../Hoshino-Backend/src/utils/twitter.ts#L194-L256) | Normalizes VxTwitter ('api.vxtwitter.com') JSON responses into ordered multi-media items. |
| `fetchStructuredTweetMedia` | `function` | [L258-L303](../../../../../Hoshino-Backend/src/utils/twitter.ts#L258-L303) | `async function fetchStructuredTweetMedia(` |
| `resolveSingleTwitterItem` | `function` | [L305-L313](../../../../../Hoshino-Backend/src/utils/twitter.ts#L305-L313) | `async function resolveSingleTwitterItem(params: {` |
| `YtdlpTweetFormat` | `interface` | [L374-L379](../../../../../Hoshino-Backend/src/utils/twitter.ts#L374-L379) | `interface YtdlpTweetFormat {` |
| `YtdlpTweetEntry` | `interface` | [L381-L386](../../../../../Hoshino-Backend/src/utils/twitter.ts#L381-L386) | `interface YtdlpTweetEntry {` |
| `pickYtdlpVideoUrl` | `function` | [L388-L408](../../../../../Hoshino-Backend/src/utils/twitter.ts#L388-L408) | `function pickYtdlpVideoUrl(entry: YtdlpTweetEntry): string \| null {` |
| `downloadTwitterMedia` | `function` | [L413-L654](../../../../../Hoshino-Backend/src/utils/twitter.ts#L413-L654) | Downloads media from a Twitter / X post (Video, GIF, Photo, or Multi-Media Album) with automated routing. |
