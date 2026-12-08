---
id: TASK-023
status: solved
priority: P1-urgent
tags: [task, solved, urgent, p1, crashlytics, downloaders, timeout, ytdlp, backend]
aliases: [TASK-023, Fix YouTube ENOENT and Downloader Command Timeouts]
created: 2026-12-08
updated: 2026-12-08
---

# ⚠️ `TASK-023` (P1 Urgent): Fix YouTube MP3 `ENOENT` & 60s `CommandTimeoutError` in Downloaders / `tomp4`

> **Status**: ✅ Solved (Code & Unit Tests Verified — Awaiting Production Runtime Verification)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]
> **Telemetry Source**: Self-Hosted Hoshino Crashlytics (`http://localhost:3040/api/crashlytics`)

## 🔥 Crashlytics Evidence (Snapshot: `2026-12-08`)
6 open Crashlytics issues (**6 occurrences**) affect media downloaders and sticker-to-video conversion:

| Issue ID | Error Type | Count | Source / Command | Message | Last Seen (UTC) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `#14` | `DownloaderError` | `1x` | `/commands/downloaders/youtube.ts` | `YouTube download failed for "Through Patches Of Violet": ENOENT: no such file or directory, open '/tmp/hoshino_yt_1796430461536_k89q2.mp3'` | `2026-12-05T00:27:48Z` |
| `#24` | `CommandTimeoutError` | `1x` | `/services/commandLoader.ts` (`twitter`) | `[agent_nay] Command "twitter" timed out after 60s for 6283199219663@s.whatsapp.net in 120363315347805879@g.us` | `2026-12-05T15:48:26Z` |
| `#13` | `CommandTimeoutError` | `1x` | `/services/commandLoader.ts` (`facebook`) | `[agent_nay] Command "facebook" timed out after 60s for 6283199219663@s.whatsapp.net in 120363315347805879@g.us` | `2026-12-03T08:04:00Z` |
| `#7` | `CommandTimeoutError` | `1x` | `/services/commandLoader.ts` (`facebook`) | `[agent_ney] Command "facebook" timed out after 60s for 6283199219663@s.whatsapp.net in 120363315347805879@g.us` | `2026-12-02T02:04:55Z` |
| `#9` | `CommandTimeoutError` | `1x` | `/services/commandLoader.ts` (`tomp4`) | `[agent_nay] Command "tomp4" timed out after 60s for 6283199219663@s.whatsapp.net in 120363315347805879@g.us` | `2026-12-02T10:25:44Z` |
| `#4` | `CommandTimeoutError` | `1x` | `/services/commandLoader.ts` (`ytmp4`) | `[agent_ney] Command "ytmp4" timed out after 60s for 6283199219663@s.whatsapp.net in 120363315347805879@g.us` | `2026-12-01T14:32:14Z` |

## 🎯 Root Cause Analysis
1. **YouTube Audio/Video `ENOENT` ([[Hoshino-Backend/utils/youtube|youtube.ts]], lines 178–216)**:
   - `downloadYoutubeMedia()` builds a literal `/tmp/hoshino_yt_<ts>_<rand>.mp3` (or `.mp4`) path and passes it as `output: outputPath` alongside `extractAudio: true, audioFormat: "mp3"` (or `mergeOutputFormat: "mp4"`).
   - When `yt-dlp` writes with an alternate extension or post-processing produces a differently named file, `fs.readFile(outputPath)` fails with `ENOENT`.
2. **Exceeding 60s Execution Guard ([[Hoshino-Backend/services/commandLoader|commandLoader.ts]], lines 721–787)**:
   - `commandLoader.ts` enforces a 60s `Promise.race` `EXECUTION_TIMEOUT` on `downloaders` (and `tovideo.ts` sets `executionTimeout: 60_000`).
   - In [[Hoshino-Backend/utils/twitter|twitter.ts]] and [[Hoshino-Backend/utils/facebook|facebook.ts]], sequential stages (`dumpSingleJson` 20s + `youtubedl` download 25s + `transcodeForWhatsapp()` ffmpeg + `getLinkPreview()` / `fbdown()` fallback + WhatsApp upload) sum to >60s. Same for `youtube.ts` (`fetchYoutubeMetadata` 20s + `youtubedl` 40s + `transcodeForWhatsapp()`).
   - `withTimeout()` rejects only the JS Promise without killing the spawned `yt-dlp` subprocess (`youtubedl.exec`), leaving orphan processes consuming CPU/bandwidth.

## 🛠️ Implementation Plan
1. **Fix `yt-dlp` Output Template & File Resolution in [[Hoshino-Backend/utils/youtube|youtube.ts]]**:
   - Use an isolated prefix or `%(ext)s` template (e.g. `basePath.%(ext)s` inside a temp prefix) and locate the produced `.mp3`/`.mp4` (cleaning up all matching temp artifacts in `finally`).
   - Verify file existence and non-zero size before returning buffer; surface clear `DownloaderError` diagnostics if `yt-dlp` produces no output.
2. **Enforce Total Budget & Process Cancellation for `yt-dlp` ([[Hoshino-Backend/utils/twitter|twitter.ts]], [[Hoshino-Backend/utils/facebook|facebook.ts]], [[Hoshino-Backend/utils/youtube|youtube.ts]])**:
   - Spawn `youtubedl.exec()` with an explicit timeout / `SIGKILL` cleanup on timeout so timed-out `yt-dlp` processes do not leak.
   - Avoid redundant `dumpSingleJson` + separate download round-trips where metadata + download can be combined (`--print-json` / `--no-simulate`) or given tighter per-step budgets so total downloader + transcode stays well within command timeout, or raise `executionTimeout` (e.g. `90_000`) on heavy video commands (`ytmp4`, `twitter`, `facebook`, [[Hoshino-Backend/commands/utility/tovideo|tovideo.ts]]).
3. **Profile `tomp4` ([[Hoshino-Backend/commands/utility/tovideo|tovideo.ts]])**:
   - Audit `convertStickerWebpToMp4()` ffmpeg flags/timeouts for high-frame-count animated WebP stickers and add timeout guard + clean error reporting.

## ✅ Acceptance & Verification Criteria
- [x] `bun run typecheck`, `bunx biome lint .`, and `bun test` (`57` tests across `12` suites, including `resolveDownloadedMediaFile` tests) pass in `Hoshino-Backend`.
- [x] `ytdlp.ts` enforces child-process `kill("SIGKILL")` on timeout (`youtube.ts`, `twitter.ts`, `facebook.ts`, `instagram.ts`) and resolves `media.%(ext)s` inside `fs.mkdtemp()` with `convertToMp3()` fallback.
- [x] `transcodeForWhatsapp()` in `media.ts` uses `runFfmpegCommand(..., 30_000)` (`runCommandWithTimeout`) and heavy commands (`youtube`, `twitter`, `facebook`, `tovideo`) raise `executionTimeout` to `90_000`.
- [ ] Live `.ytmp3 "Through Patches Of Violet"`, `twitter`, `facebook`, `ytmp4`, and `tomp4` verified on running backend and Crashlytics issues `#14`, `#24`, `#13`, `#7`, `#9`, `#4` marked `resolved`.
