---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/utils/youtube.ts`

**Source**: [youtube.ts](../../../../../Hoshino-Backend/src/utils/youtube.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 246
- **Symbols**: 9

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `YoutubeMetadata` | `interface` | [L9-L19](../../../../../Hoshino-Backend/src/utils/youtube.ts#L9-L19) | `export interface YoutubeMetadata {` |
| `YoutubeDownloadResult` | `interface` | [L21-L27](../../../../../Hoshino-Backend/src/utils/youtube.ts#L21-L27) | `export interface YoutubeDownloadResult {` |
| `isValidYoutubeUrl` | `function` | [L35-L37](../../../../../Hoshino-Backend/src/utils/youtube.ts#L35-L37) | Checks if the given string is a valid YouTube URL. |
| `extractYoutubeId` | `function` | [L42-L45](../../../../../Hoshino-Backend/src/utils/youtube.ts#L42-L45) | Extracts YouTube Video ID from a URL. |
| `formatViews` | `function` | [L50-L62](../../../../../Hoshino-Backend/src/utils/youtube.ts#L50-L62) | Formats view count into human-readable string (e.g. 1.2M, 450K). |
| `formatDuration` | `function` | [L67-L79](../../../../../Hoshino-Backend/src/utils/youtube.ts#L67-L79) | Formats duration in seconds to MM:SS or HH:MM:SS. |
| `sanitizeFileName` | `function` | [L84-L89](../../../../../Hoshino-Backend/src/utils/youtube.ts#L84-L89) | Sanitizes a title for use in filenames. |
| `fetchYoutubeMetadata` | `function` | [L94-L150](../../../../../Hoshino-Backend/src/utils/youtube.ts#L94-L150) | Fetches YouTube video metadata from a direct URL or search query. |
| `downloadYoutubeMedia` | `function` | [L155-L245](../../../../../Hoshino-Backend/src/utils/youtube.ts#L155-L245) | Downloads a YouTube video (MP4) or audio (MP3) into a buffer with automated cleanup. |
