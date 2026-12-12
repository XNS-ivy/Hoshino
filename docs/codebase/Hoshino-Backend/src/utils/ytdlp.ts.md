---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/utils/ytdlp.ts`

**Source**: [ytdlp.ts](../../../../../Hoshino-Backend/src/utils/ytdlp.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 192
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `getYtdlpClient` | `function` | [L7-L16](../../../../../Hoshino-Backend/src/utils/ytdlp.ts#L7-L16) | `function getYtdlpClient() {` |
| `ResolvedTempMediaFile` | `interface` | [L18-L22](../../../../../Hoshino-Backend/src/utils/ytdlp.ts#L18-L22) | `export interface ResolvedTempMediaFile {` |
| `createDownloaderError` | `function` | [L26-L30](../../../../../Hoshino-Backend/src/utils/ytdlp.ts#L26-L30) | `function createDownloaderError(message: string): Error {` |
| `killSubprocessSafely` | `function` | [L32-L34](../../../../../Hoshino-Backend/src/utils/ytdlp.ts#L32-L34) | `function killSubprocessSafely(proc: {` |
| `execYtdlpWithTimeout` | `function` | [L51-L56](../../../../../Hoshino-Backend/src/utils/ytdlp.ts#L51-L56) | Executes 'yt-dlp' via 'youtubedl.exec()' with an enforced wall-clock deadline. Kills the spawned subprocess cleanly on timeout so stalled downloads never leak orphan processes. |
| `resolveDownloadedMediaFile` | `function` | [L117-L165](../../../../../Hoshino-Backend/src/utils/ytdlp.ts#L117-L165) | Scans an isolated temporary download directory for the produced media file, ignoring incomplete '.part'/'.ytdl' artifacts and preferring expected extensions. |
| `runYtdlpDownload` | `function` | [L170-L191](../../../../../Hoshino-Backend/src/utils/ytdlp.ts#L170-L191) | Runs 'yt-dlp' into an isolated directory using 'media.%(ext)s' and returns the resolved buffer. |
