---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-14
---

# `Hoshino-Backend/src/utils/instagram.ts`

**Source**: [instagram.ts](../../../../../Hoshino-Backend/src/utils/instagram.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 801
- **Symbols**: 22

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `InstagramMediaItem` | `interface` | [L18-L22](../../../../../Hoshino-Backend/src/utils/instagram.ts#L18-L22) | `export interface InstagramMediaItem {` |
| `InstagramDownloadResult` | `interface` | [L24-L30](../../../../../Hoshino-Backend/src/utils/instagram.ts#L24-L30) | `export interface InstagramDownloadResult {` |
| `isValidInstagramOrThreadsUrl` | `function` | [L40-L42](../../../../../Hoshino-Backend/src/utils/instagram.ts#L40-L42) | Checks whether input matches a supported public Instagram or Threads post/reel URL. |
| `isThreadsUrl` | `function` | [L47-L64](../../../../../Hoshino-Backend/src/utils/instagram.ts#L47-L64) | Checks whether a URL belongs to Meta Threads rather than Instagram. |
| `normalizeSocialUrl` | `function` | [L69-L75](../../../../../Hoshino-Backend/src/utils/instagram.ts#L69-L75) | Normalizes a candidate Instagram/Threads URL by adding HTTPS when omitted and stripping tracking fragments. |
| `hasVideoUrlHint` | `function` | [L77-L85](../../../../../Hoshino-Backend/src/utils/instagram.ts#L77-L85) | `function hasVideoUrlHint(value: string): boolean {` |
| `inferMediaKindFromUrl` | `function` | [L91-L129](../../../../../Hoshino-Backend/src/utils/instagram.ts#L91-L129) | Infers whether a media URL points to a video or image, inspecting wrapped JWT 'token' payloads (such as RapidCDN/SnapSave links returned by 'btch-downloader') when the outer URL omits extensions. |
| `deduplicateMediaItems` | `function` | [L131-L153](../../../../../Hoshino-Backend/src/utils/instagram.ts#L131-L153) | `function deduplicateMediaItems(` |
| `YtdlpFormatEntry` | `interface` | [L155-L160](../../../../../Hoshino-Backend/src/utils/instagram.ts#L155-L160) | `interface YtdlpFormatEntry {` |
| `YtdlpThumbnailEntry` | `interface` | [L162-L166](../../../../../Hoshino-Backend/src/utils/instagram.ts#L162-L166) | `export interface YtdlpThumbnailEntry {` |
| `YtdlpMediaNode` | `interface` | [L168-L174](../../../../../Hoshino-Backend/src/utils/instagram.ts#L168-L174) | `export interface YtdlpMediaNode {` |
| `pickYtdlpEntryUrl` | `function` | [L179-L182](../../../../../Hoshino-Backend/src/utils/instagram.ts#L179-L182) | Resolves a playable progressive MP4/image URL from a yt-dlp item when top-level '.url' is omitted for DASH streams. |
| `pickYtdlpEntryOrImage` | `function` | [L230-L233](../../../../../Hoshino-Backend/src/utils/instagram.ts#L230-L233) | `function pickYtdlpEntryOrImage(node: YtdlpMediaNode): {` |
| `YtdlpExtractionOutput` | `interface` | [L251-L255](../../../../../Hoshino-Backend/src/utils/instagram.ts#L251-L255) | `interface YtdlpExtractionOutput {` |
| `extractInstagramWithYtdlp` | `function` | [L257-L307](../../../../../Hoshino-Backend/src/utils/instagram.ts#L257-L307) | `async function extractInstagramWithYtdlp(` |
| `fetchAndSniffMedia` | `function` | [L309-L333](../../../../../Hoshino-Backend/src/utils/instagram.ts#L309-L333) | `async function fetchAndSniffMedia(item: InstagramMediaItem) {` |
| `decodeEscapedHtmlUrl` | `function` | [L335-L343](../../../../../Hoshino-Backend/src/utils/instagram.ts#L335-L343) | `function decodeEscapedHtmlUrl(raw: string): string {` |
| `isInstagramPlaceholderUrl` | `function` | [L345-L352](../../../../../Hoshino-Backend/src/utils/instagram.ts#L345-L352) | `function isInstagramPlaceholderUrl(rawUrl: string): boolean {` |
| `extractInstagramFromCrawlerHtml` | `function` | [L354-L357](../../../../../Hoshino-Backend/src/utils/instagram.ts#L354-L357) | `async function extractInstagramFromCrawlerHtml(cleanUrl: string): Promise<{` |
| `InstagramExtractorDeps` | `interface` | [L429-L435](../../../../../Hoshino-Backend/src/utils/instagram.ts#L429-L435) | `export interface InstagramExtractorDeps {` |
| `extractInstagramOrThreadsMedia` | `function` | [L440-L652](../../../../../Hoshino-Backend/src/utils/instagram.ts#L440-L652) | Extracts public Instagram (Posts, Reels, Carousels) or Threads media URLs cleanly. |
| `deliverInstagramOrThreadsMedia` | `function` | [L657-L662](../../../../../Hoshino-Backend/src/utils/instagram.ts#L657-L662) | Downloads and delivers a single or multi-slide Instagram/Threads post into a WhatsApp chat. |
