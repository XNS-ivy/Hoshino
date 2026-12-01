---
tags: [memory, backend, utils, sticker, ffmpeg, sharp, webp]
aliases: [StickerEngine, makeSticker, makeAnimatedSticker, writeExif, parseStickerOptions]
updated: 2026-12-01
---

# 🧩 WhatsApp Sticker & Compression Engine (`sticker.ts`)

**Source Code**: [Hoshino-Backend/src/utils/sticker.ts](../../../Hoshino-Backend/src/utils/sticker.ts)

> [!NOTE]
> Builds static and animated 512x512 WebP WhatsApp stickers with custom EXIF pack metadata and a 6-tier `ffmpeg` compression fallback pipeline that keeps animated stickers under WhatsApp's 850 KB size ceiling.

---

## 🔗 Dependencies
- **External**: `node:crypto` (`randomUUID`), `node:fs`, `node:os`, `node:path`, `sharp`, `node-webpmux`, `ffmpeg` CLI (`Bun.spawn`)
- **Consumers**: [[Hoshino-Backend/commands/utility/sticker|sticker command]]

---

## 📦 Exported Types & Constants

- **`StickerOptions`**:
  `{ crop?: boolean; fit?: "contain" | "cover" | "fill" | "inside" | "outside"; quality?: number; lossless?: boolean; fps?: number; duration?: number; packname?: string; publisher?: string }`
- **`STICKER_ARG_MAP`**: Keyword flag presets mapped from CLI arguments (`crop`, `hq`, `lq`, `cover`, `fill`, `contain`, fps/duration flags).

---

## 🔧 Functions

### `parseStickerOptions(args: string[]): StickerOptions`
Parses argument flags against `STICKER_ARG_MAP` plus custom EXIF separator (`PackName | AuthorName`).

### `writeExif(media: Buffer, packname = "Hoshino Bot", publisher = "XNS-ivy"): Promise<Buffer>`
Embeds WhatsApp WebP EXIF metadata (`sticker-pack-name`, `sticker-pack-publisher`) via `node-webpmux`.

### `makeSticker(buffer: Buffer, opt: StickerOptions = {}): Promise<Buffer>`
Resizes static image buffer to `512x512` (preserving transparency background `{ r: 0, g: 0, b: 0, alpha: 0 }`) with `fit` & `webp({ quality, lossless })` via `sharp`, then applies `writeExif()`.

### `makeAnimatedSticker(buffer: Buffer, opt: StickerOptions = {}): Promise<Buffer>`
Converts video/GIF buffers to looping animated WebP in `os.tmpdir()` using a 6-tier size guard (`> 850 KB`):
1. **Tier 1**: Initial `512x512`, `quality: 70` (or `opt.quality`), `fps: 15`, `duration: 6.0s`.
2. **Tier 2**: Drops `quality = 50`, `fps = 12` (when not overridden by `opt`).
3. **Tier 3**: Downscales to `400x400`, `quality = 45`, `fps = 12`.
4. **Tier 4**: Downscales to `320x320`, `quality = 35`, `fps = 10`.
5. **Tier 5**: Downscales to `256x256`, `quality = 25`, `fps = 8`.
6. **Tier 6**: Iteratively multiplies `duration` by `0.85` (floor `2.0s`) until `<= 850 KB`.
- **Fallbacks & Cleanup**: Falls back to static `makeSticker()` if `stat.size === 0`; always unlinks temporary input/output files in `finally`.
