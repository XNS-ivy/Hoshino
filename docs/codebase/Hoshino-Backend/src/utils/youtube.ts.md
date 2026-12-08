---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/utils/youtube.ts`

**Source**: [youtube.ts](../../../../../Hoshino-Backend/src/utils/youtube.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 234
- **Symbols**: 9

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `YoutubeMetadata` | `interface` | [L10-L20](../../../../../Hoshino-Backend/src/utils/youtube.ts#L10-L20) | `export interface YoutubeMetadata {` |
| `YoutubeDownloadResult` | `interface` | [L22-L28](../../../../../Hoshino-Backend/src/utils/youtube.ts#L22-L28) | `export interface YoutubeDownloadResult {` |
| `isValidYoutubeUrl` | `function` | [L36-L38](../../../../../Hoshino-Backend/src/utils/youtube.ts#L36-L38) | Checks if the given string is a valid YouTube URL. |
| `extractYoutubeId` | `function` | [L43-L46](../../../../../Hoshino-Backend/src/utils/youtube.ts#L43-L46) | Extracts YouTube Video ID from a URL. |
| `formatViews` | `function` | [L51-L63](../../../../../Hoshino-Backend/src/utils/youtube.ts#L51-L63) | Formats view count into human-readable string (e.g. 1.2M, 450K). |
| `formatDuration` | `function` | [L68-L80](../../../../../Hoshino-Backend/src/utils/youtube.ts#L68-L80) | Formats duration in seconds to MM:SS or HH:MM:SS. |
| `sanitizeFileName` | `function` | [L85-L90](../../../../../Hoshino-Backend/src/utils/youtube.ts#L85-L90) | Sanitizes a title for use in filenames. |
| `fetchYoutubeMetadata` | `function` | [L95-L148](../../../../../Hoshino-Backend/src/utils/youtube.ts#L95-L148) | Fetches YouTube video metadata from a direct URL or search query. |
| `downloadYoutubeMedia` | `function` | [L153-L233](../../../../../Hoshino-Backend/src/utils/youtube.ts#L153-L233) | Downloads a YouTube video (MP4) or audio (MP3) into a buffer with automated cleanup. |
