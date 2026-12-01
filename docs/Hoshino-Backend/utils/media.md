---
tags: [memory, backend, utils, media, ffmpeg, transcoder]
aliases: [MediaTranscoder, transcodeForWhatsapp]
updated: 2026-12-01
---

# 🎞️ WhatsApp Media Transcoder (`media.ts`)

**Source Code**: [Hoshino-Backend/src/utils/media.ts](../../../Hoshino-Backend/src/utils/media.ts)

> [!NOTE]
> Re-encodes video and animated GIF buffers into WhatsApp mobile-compatible H.264 Baseline Profile Level 3.0 MP4 buffers with even dimensions and `yuv420p` pixel format.

---

## 🔗 Dependencies
- **Consumers**: [[Hoshino-Backend/utils/facebook|facebook.ts]], [[Hoshino-Backend/utils/twitter|twitter.ts]], [[Hoshino-Backend/utils/youtube|youtube.ts]], [[Hoshino-Backend/commands/downloaders/pinterest|pinterest command]]

---

## 🔧 Functions

### `detectExtension(buf: Buffer): string` *(internal)*
Inspects binary magic bytes to determine temporary file extension before spawning `ffmpeg`.

### `transcodeForWhatsapp(inputBuffer: Buffer, isGif = false): Promise<Buffer>`
Transcodes an arbitrary video or GIF buffer (when `isGif = true`, produces looping silent MP4 for `gifPlayback`) using `libx264` Baseline Level 3.0, `yuv420p`, even dimensions (`trunc(iw/2)*2`), and `+faststart` moov atom placement for mobile streaming.
