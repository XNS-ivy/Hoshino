---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/utils/ytdlp.ts`

**Source**: [ytdlp.ts](../../../../../Hoshino-Backend/src/utils/ytdlp.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 180
- **Symbols**: 6

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ResolvedTempMediaFile` | `interface` | [L6-L10](../../../../../Hoshino-Backend/src/utils/ytdlp.ts#L6-L10) | `export interface ResolvedTempMediaFile {` |
| `createDownloaderError` | `function` | [L14-L18](../../../../../Hoshino-Backend/src/utils/ytdlp.ts#L14-L18) | `function createDownloaderError(message: string): Error {` |
| `killSubprocessSafely` | `function` | [L20-L22](../../../../../Hoshino-Backend/src/utils/ytdlp.ts#L20-L22) | `function killSubprocessSafely(proc: {` |
| `execYtdlpWithTimeout` | `function` | [L39-L44](../../../../../Hoshino-Backend/src/utils/ytdlp.ts#L39-L44) | Executes 'yt-dlp' via 'youtubedl.exec()' with an enforced wall-clock deadline. Kills the spawned subprocess cleanly on timeout so stalled downloads never leak orphan processes. |
| `resolveDownloadedMediaFile` | `function` | [L105-L153](../../../../../Hoshino-Backend/src/utils/ytdlp.ts#L105-L153) | Scans an isolated temporary download directory for the produced media file, ignoring incomplete '.part'/'.ytdl' artifacts and preferring expected extensions. |
| `runYtdlpDownload` | `function` | [L158-L179](../../../../../Hoshino-Backend/src/utils/ytdlp.ts#L158-L179) | Runs 'yt-dlp' into an isolated directory using 'media.%(ext)s' and returns the resolved buffer. |
