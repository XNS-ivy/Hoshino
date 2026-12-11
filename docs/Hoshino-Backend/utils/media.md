---
tags: [memory, backend, utils, media, ffmpeg, transcoder]
aliases: [MediaTranscoder, transcodeForWhatsapp, normalizeImageForWhatsapp]
updated: 2026-12-11
---

# 🎞️ WhatsApp Media Transcoder (`media.ts`)

**Source Code**: [Hoshino-Backend/src/utils/media.ts](../../../Hoshino-Backend/src/utils/media.ts)

> [!NOTE]
> Re-encodes video and animated GIF buffers into WhatsApp mobile-compatible H.264 Baseline Profile Level 3.0 MP4 buffers, extracts `audio/mpeg` MP3s, encodes mono 48kHz Ogg/Opus Voice Notes (`ptt`), renders `512x512` square Video Notes (`ptv`), and unpacks animated WebP stickers (including Sound Sticker audio muxing).

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/logger|logger]], [[Hoshino-Backend/utils/networkGuard|runCommandWithTimeout()]], [[Hoshino-Backend/utils/sticker|probeMediaStreams()]]
- **External**: `node:crypto`, `node:fs/promises`, `node:os`, `node:path`, `sharp`, `ffmpeg` CLI (`runCommandWithTimeout`)
- **Consumers**: [[Hoshino-Backend/utils/facebook|facebook.ts]], [[Hoshino-Backend/utils/instagram|instagram.ts]], [[Hoshino-Backend/utils/twitter|twitter.ts]], [[Hoshino-Backend/utils/youtube|youtube.ts]], [[Hoshino-Backend/modules/baileys/utils/albumHelper|albumHelper.ts]], [[Hoshino-Backend/commands/downloaders/pinterest|pinterest command]], [[Hoshino-Backend/commands/utility/tovideo|tovideo.ts]], [[Hoshino-Backend/commands/utility/toaudio|toaudio.ts]], [[Hoshino-Backend/commands/utility/tovn|tovn.ts]], [[Hoshino-Backend/commands/utility/toptv|toptv.ts]]

---

## 📦 Exports & Functions

### `SniffedMediaResult` & `sniffMediaBuffer(buf, contentType?, contentDisposition?): SniffedMediaResult`
Inspects binary magic bytes (`JPEG`, `PNG`, `GIF`, `WebP`, `AVIF`/`HEIC` vs ISO BMFF `MP4`/`MOV`, `WebM`/`EBML`, `AVI`, `FLV`) and rejects HTML/XML/JSON error pages (`kind: "invalid"`), falling back to `Content-Type` / `Content-Disposition` filename hints only when magic bytes are inconclusive. Prevents proxy CDNs serving MP4s under `application/octet-stream` from being misclassified as images.

### `detectExtension(buf: Buffer): string` *(internal)*
Inspects binary magic bytes (`gif`, `png`, `jpg`, `ogg`, `mp3`, `wav`, `webp`, defaulting `mp4`) to determine temporary file extensions before spawning `ffmpeg`.

### `transcodeForWhatsapp(inputBuffer: Buffer, isGif = false): Promise<Buffer>`
Transcodes an arbitrary video or GIF buffer (when `isGif = true`, produces looping silent MP4 for `gifPlayback`) via `runFfmpegCommand(..., 30_000)` using `libx264` Baseline Level 3.0, `yuv420p`, even dimensions (`trunc(iw/2)*2`), and `+faststart` moov atom placement for mobile streaming, killing stalled `ffmpeg` processes cleanly on timeout and falling back to `inputBuffer` on error.

### `convertToMp3(inputBuffer: Buffer): Promise<Buffer>`
Probes audio streams and converts video/audio/Ogg inputs to `192kbps` `audio/mpeg` (`libmp3lame`).

### `convertToVoiceNote(inputBuffer: Buffer): Promise<{ buffer: Buffer; durationSec: number }>`
Encodes audio/video inputs to mono `48kHz` `64kbps` Ogg/Opus (`libopus`, `-avoid_negative_ts make_zero`) and probes output duration.

### `convertToVideoNote(inputBuffer: Buffer, maxDurationSec = 60): Promise<Buffer>`
Center-crops (`min(iw,ih)` square) and scales videos/GIFs into `512x512` `yuv420p` Baseline H.264 MP4 (with AAC audio if present) ready for `ptv: true`.

### `convertStickerWebpToMp4(webpBuffer: Buffer, audioBuffer?: Buffer | null): Promise<{ buffer: Buffer; isAnimated: boolean; hasAudio: boolean }>`
Unpacks animated WebP frames via `sharp(..., { animated: true }).gif()` and converts them cleanly into MP4 (muxing embedded Sound Sticker `audioBuffer` with `-stream_loop -1 ... -shortest` when present, or `-loop 1` still image for static Sound Stickers).

### `NormalizedWhatsappImage` & `normalizeImageForWhatsapp(inputBuffer: Buffer, fallbackMimetype?: string): Promise<NormalizedWhatsappImage>`
Normalizes downloaded photo buffers (`image/webp`, `image/avif`, `image/heic`, JPEG/PNG variants) into WhatsApp-compatible `image/jpeg` buffers with `{ buffer, mimetype, width?, height? }` using `sharp`, preventing WhatsApp client rendering failures or Jimp thumbnail extraction crashes on modern image formats.
