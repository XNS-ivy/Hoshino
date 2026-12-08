---
tags: [memory, backend, utils, ytdlp, timeout]
aliases: [YtdlpRunner, ytdlp.ts, execYtdlpWithTimeout, runYtdlpJson, runYtdlpDownload, resolveDownloadedMediaFile]
updated: 2026-12-08
---

# 📥 Cancellable `yt-dlp` Runner & Temp Resolver (`ytdlp.ts`)

**Source Code**: [Hoshino-Backend/src/utils/ytdlp.ts](../../../Hoshino-Backend/src/utils/ytdlp.ts)

> [!NOTE]
> Shared `yt-dlp` subprocess helper enforcing wall-clock timeouts with child-process termination (`kill("SIGKILL")`) and isolated temp-directory output resolution (`media.%(ext)s`), eliminating `ENOENT` extension mismatches and leaked `yt-dlp` orphan processes across downloaders.

---

## 🔗 Dependencies
- **External**: `node:fs/promises`, `node:path`, `youtube-dl-exec`
- **Consumers**: [[Hoshino-Backend/utils/youtube|youtube.ts]], [[Hoshino-Backend/utils/twitter|twitter.ts]], [[Hoshino-Backend/utils/facebook|facebook.ts]], [[Hoshino-Backend/utils/instagram|instagram.ts]]

---

## 📦 Interfaces
- **`ResolvedTempMediaFile`**: `{ filePath: string; ext: string; buffer: Buffer }`

---

## 🔧 Functions
- **`execYtdlpWithTimeout(target, flags, timeoutMs, timeoutMessage): Promise<{ stdout: string; stderr: string }>`**: Spawns `youtubedl.exec(target, flags)`, races against `timeoutMs`, kills the subprocess cleanly on timeout, suppresses late child rejections, and throws `DownloaderError` on failure.
- **`runYtdlpJson<T>(target, flags, timeoutMs, timeoutMessage): Promise<T>`**: Executes `--dump-single-json` under `execYtdlpWithTimeout` and parses the returned JSON payload.
- **`resolveDownloadedMediaFile(workDir, preferredExtensions): Promise<ResolvedTempMediaFile>`**: Scans an isolated temp directory, skips incomplete `.part`/`.ytdl`/`.temp`/`.tmp` or zero-byte files, prioritizes `preferredExtensions`, and reads the non-empty buffer.
- **`runYtdlpDownload(target, flags, workDir, preferredExtensions, timeoutMs, timeoutMessage): Promise<ResolvedTempMediaFile>`**: Downloads with `output: path.join(workDir, "media.%(ext)s")` and `noPart: true`, then resolves the produced media file via `resolveDownloadedMediaFile()`.
