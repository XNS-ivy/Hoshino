---
tags: [memory, backend, utils, sticker, ffmpeg, sharp, webp, audio]
aliases: [StickerEngine, makeSticker, makeAnimatedSticker, makeSoundSticker, writeExif, parseStickerOptions, probeMediaStreams]
updated: 2026-12-02
---

# 🧩 WhatsApp Sticker & Compression Engine (`sticker.ts`)

**Source Code**: [Hoshino-Backend/src/utils/sticker.ts](../../../Hoshino-Backend/src/utils/sticker.ts)

> [!NOTE]
> Builds static, animated, and sound-enabled 512x512 WebP WhatsApp stickers with custom EXIF pack metadata, a 6-tier `ffmpeg` compression fallback pipeline (`<= 850 KB`), `ffprobe` stream inspection, and mono 48kHz Ogg/Opus audio extraction (`<= 900 KB`).

---

## 🔗 Dependencies
- **External**: `node:crypto` (`randomUUID`), `node:fs/promises`, `node:os`, `node:path`, `sharp`, `node-webpmux`, `ffmpeg` & `ffprobe` CLI (`Bun.spawn`)
- **Consumers**: [[Hoshino-Backend/commands/utility/sticker|sticker command]], [[Hoshino-Backend/commands/utility/soundsticker|soundsticker command]]

---

## 📦 Exported Types & Constants

- **`StickerOptions`**:
  `{ crop?: boolean; fit?: "contain" | "cover" | "fill" | "inside" | "outside"; quality?: number; lossless?: boolean; fps?: number; duration?: number; packname?: string; publisher?: string }`
- **`SoundStickerMedia`**:
  `{ sticker: Buffer; audio: Buffer; durationSec: number; durationMs: number; isAnimated: boolean }`
- **`SoundStickerErrorCode` / `SoundStickerConversionError`**:
  Typed error codes `"NO_VIDEO_TRACK" | "NO_AUDIO_TRACK" | "AUDIO_EXTRACT_FAILED" | "AUDIO_TOO_LARGE"`.
- **`STICKER_ARG_MAP`**: Keyword flag presets mapped from CLI arguments (`crop`, `hq`, `lq`, `cover`, `fill`, `contain`, `inside`, `outside`, `lossless`, `fps8..24`, `3s`, `5s`, `8s`, `10s`, `15s`, `20s`).

---

## 🔧 Functions

### `probeMediaStreams(filePath: string): Promise<{ hasVideo: boolean; hasAudio: boolean; durationSec: number | null }>`
Runs `ffprobe -show_entries format=duration:stream=codec_type -of json` to inspect stream types and total duration without decoding frames.

### `parseStickerOptions(args: string[]): StickerOptions`
Parses argument flags against `STICKER_ARG_MAP` plus custom EXIF separator (`PackName | AuthorName`).

### `writeExif(media: Buffer, packname = "Hoshino Bot", publisher = "XNS-ivy"): Promise<Buffer>`
Embeds WhatsApp WebP EXIF metadata (`sticker-pack-name`, `sticker-pack-publisher`) via `node-webpmux`.

### `makeSticker(buffer: Buffer, opt: StickerOptions = {}): Promise<Buffer>`
Resizes static image buffer to `512x512` (preserving transparency background `{ r: 0, g: 0, b: 0, alpha: 0 }`) with `fit` & `webp({ quality, lossless })` via `sharp`, then applies `writeExif()`.

### `makeAnimatedSticker(buffer: Buffer, opt: StickerOptions = {}): Promise<Buffer>`
Converts video/GIF buffers to looping animated WebP in `os.tmpdir()` using shared `buildAnimatedWebpWithFallback()` (`defaultDuration = 6.0s`, 6-tier `> 850 KB` size guard, static `makeSticker()` fallback on empty output, and `finally` cleanup).

### `makeSoundSticker(buffer: Buffer, opt: StickerOptions = {}): Promise<SoundStickerMedia>`
1. Inspects input streams via `probeMediaStreams()` and throws `SoundStickerConversionError` (`NO_VIDEO_TRACK` / `NO_AUDIO_TRACK`) if missing.
2. Generates the visual animated WebP (`defaultDuration = 8.0s`, capped at `30s`) via shared `buildAnimatedWebpWithFallback()`.
3. Extracts mono 48kHz Ogg/Opus (`-map 0:a:0 -vn -sn -dn -ac 1 -ar 48000 -af aresample=async=1:first_pts=0,... -c:a libopus -b:a 64k -map_metadata -1`) matched to the effective rendered duration (`<= 900 KB`, with automatic `32k` bitrate retry fallback).
4. Probes the final Ogg/Opus duration and returns `{ sticker, audio, durationSec, durationMs, isAnimated }`.
