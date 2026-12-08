---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/utils/instagram.ts`

**Source**: [instagram.ts](../../../../../Hoshino-Backend/src/utils/instagram.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 594
- **Symbols**: 16

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `InstagramMediaItem` | `interface` | [L14-L18](../../../../../Hoshino-Backend/src/utils/instagram.ts#L14-L18) | `export interface InstagramMediaItem {` |
| `InstagramDownloadResult` | `interface` | [L20-L26](../../../../../Hoshino-Backend/src/utils/instagram.ts#L20-L26) | `export interface InstagramDownloadResult {` |
| `isValidInstagramOrThreadsUrl` | `function` | [L36-L38](../../../../../Hoshino-Backend/src/utils/instagram.ts#L36-L38) | Checks whether input matches a supported public Instagram or Threads post/reel URL. |
| `isThreadsUrl` | `function` | [L43-L60](../../../../../Hoshino-Backend/src/utils/instagram.ts#L43-L60) | Checks whether a URL belongs to Meta Threads rather than Instagram. |
| `normalizeSocialUrl` | `function` | [L65-L71](../../../../../Hoshino-Backend/src/utils/instagram.ts#L65-L71) | Normalizes a candidate Instagram/Threads URL by adding HTTPS when omitted and stripping tracking fragments. |
| `hasVideoUrlHint` | `function` | [L73-L81](../../../../../Hoshino-Backend/src/utils/instagram.ts#L73-L81) | `function hasVideoUrlHint(value: string): boolean {` |
| `inferMediaKindFromUrl` | `function` | [L87-L125](../../../../../Hoshino-Backend/src/utils/instagram.ts#L87-L125) | Infers whether a media URL points to a video or image, inspecting wrapped JWT 'token' payloads (such as RapidCDN/SnapSave links returned by 'btch-downloader') when the outer URL omits extensions. |
| `deduplicateMediaItems` | `function` | [L127-L149](../../../../../Hoshino-Backend/src/utils/instagram.ts#L127-L149) | `function deduplicateMediaItems(` |
| `YtdlpFormatEntry` | `interface` | [L151-L156](../../../../../Hoshino-Backend/src/utils/instagram.ts#L151-L156) | `interface YtdlpFormatEntry {` |
| `YtdlpMediaNode` | `interface` | [L158-L163](../../../../../Hoshino-Backend/src/utils/instagram.ts#L158-L163) | `export interface YtdlpMediaNode {` |
| `pickYtdlpEntryUrl` | `function` | [L168-L171](../../../../../Hoshino-Backend/src/utils/instagram.ts#L168-L171) | Resolves a playable progressive MP4/image URL from a yt-dlp item when top-level '.url' is omitted for DASH streams. |
| `YtdlpExtractionOutput` | `interface` | [L219-L223](../../../../../Hoshino-Backend/src/utils/instagram.ts#L219-L223) | `interface YtdlpExtractionOutput {` |
| `extractInstagramWithYtdlp` | `function` | [L225-L274](../../../../../Hoshino-Backend/src/utils/instagram.ts#L225-L274) | `async function extractInstagramWithYtdlp(` |
| `fetchAndSniffMedia` | `function` | [L276-L300](../../../../../Hoshino-Backend/src/utils/instagram.ts#L276-L300) | `async function fetchAndSniffMedia(item: InstagramMediaItem) {` |
| `extractInstagramOrThreadsMedia` | `function` | [L305-L477](../../../../../Hoshino-Backend/src/utils/instagram.ts#L305-L477) | Extracts public Instagram (Posts, Reels, Carousels) or Threads media URLs cleanly. |
| `deliverInstagramOrThreadsMedia` | `function` | [L482-L487](../../../../../Hoshino-Backend/src/utils/instagram.ts#L482-L487) | Downloads and delivers a single or multi-slide Instagram/Threads post into a WhatsApp chat. |
