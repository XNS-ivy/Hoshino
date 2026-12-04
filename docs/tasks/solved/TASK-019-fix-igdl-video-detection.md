---
id: TASK-019
status: solved
tags: [task, solved, backend, downloaders, instagram, media, bugfix]
aliases: [TASK-019, Fix igdl Video Classification and Blank Media Bug]
created: 2026-12-04
updated: 2026-12-04
---

# ✅ `TASK-019`: Fix `.igdl` Sending Instagram Videos as Blank Image Messages

> **Status**: ✅ Solved — Ready for Runtime Verification
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Root Cause & Fix Summary
1. **Magic-Byte Media Sniffer ([[Hoshino-Backend/utils/media|media.ts]])**:
   - Added `sniffMediaBuffer(buf, contentType?, contentDisposition?)` to detect actual image (`JPEG`, `PNG`, `GIF`, `WebP`, `AVIF`/`HEIC`) vs video (`MP4`/`MOV` `ftyp`/`moov`/`mdat`, `WebM`/`EBML`, `AVI`, `FLV`) signatures and reject HTML/XML/JSON error responses (`kind: "invalid"`), rather than trusting extensionless URLs or `application/octet-stream` headers.
2. **Response Header Exposure ([[Hoshino-Backend/utils/networkGuard|networkGuard.ts]])**:
   - Extended `fetchBoundedBuffer()` to return `contentDisposition` alongside `buffer` and `contentType`.
3. **Instagram URL & Delivery Pipeline ([[Hoshino-Backend/utils/instagram|instagram.ts]])**:
   - Exported `inferMediaKindFromUrl()` with JWT `token` payload inspection (`filename` / `url`) for RapidCDN `/v2?token=...` proxy URLs returned by `btch-downloader`'s `igdl()`.
   - Updated `deliverInstagramOrThreadsMedia()` to verify downloads via `sniffMediaBuffer()`, transcode detected videos via `transcodeForWhatsapp()`, reject non-media HTML payloads, and fall back to `extractInstagramWithYtdlp()` if the primary Instagram CDN fails.
4. **Carousel Album Protection ([[Hoshino-Backend/modules/baileys/utils/albumHelper|albumHelper.ts]])**:
   - Updated `sendMediaAlbumFromUrls()` to use `sniffMediaBuffer()`, skip invalid slides, transcode video slides, and assign proper `"video/mp4"` / image mimetypes instead of `"application/octet-stream"`.

## ✅ Verification
- Added regression tests in `tests/creativeAiMedia.test.ts` (JWT RapidCDN URL inference, `application/octet-stream` MP4 sniffing, HTML rejection, mock `sock.sendMessage` `{ video }` dispatch).
- Live extraction & sniffing check against `https://www.instagram.com/reel/DKPtUL_S9Nh/` confirmed `kind: "video"`, `815,955` bytes `ftypisom` MP4 detected as `{ kind: "video", mimetype: "video/mp4" }`.
- Backend checks after final code edit: `bun run typecheck` (exit 0), `bunx biome lint .` (165 files, 0 errors, 0 warnings), `bun test` (50 pass, 0 fail, 395 expects across 10 files), and `resolve-path.ts --audit` (`0` broken links).
