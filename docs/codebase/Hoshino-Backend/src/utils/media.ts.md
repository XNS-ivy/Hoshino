---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/utils/media.ts`

**Source**: [media.ts](../../../../../Hoshino-Backend/src/utils/media.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 587
- **Symbols**: 9

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `SniffedMediaResult` | `interface` | [L10-L13](../../../../../Hoshino-Backend/src/utils/media.ts#L10-L13) | `export interface SniffedMediaResult {` |
| `sniffMediaBuffer` | `function` | [L30-L156](../../../../../Hoshino-Backend/src/utils/media.ts#L30-L156) | Inspects binary magic bytes and HTTP response headers to reliably classify downloaded image vs video buffers and reject HTML/JSON error pages before WhatsApp dispatch. |
| `detectExtension` | `function` | [L161-L183](../../../../../Hoshino-Backend/src/utils/media.ts#L161-L183) | Detects the media format/extension from buffer magic bytes. |
| `runFfmpegCommand` | `function` | [L185-L188](../../../../../Hoshino-Backend/src/utils/media.ts#L185-L188) | `async function runFfmpegCommand(` |
| `transcodeForWhatsapp` | `function` | [L208-L278](../../../../../Hoshino-Backend/src/utils/media.ts#L208-L278) | Transcodes a video or GIF buffer into a standard WhatsApp-compatible MP4 format. - Auto-detects input format (raw .gif, .mp4, .webp) to prevent demuxer failures - Forces H.264 (libx264) Baseline Profile Level 3.0 and yuv420p pixel format - Normalizes dimension |
| `convertToMp3` | `function` | [L283-L326](../../../../../Hoshino-Backend/src/utils/media.ts#L283-L326) | Extracts or converts an audio/video buffer into a 192kbps MP3 buffer ('audio/mpeg'). |
| `convertToVoiceNote` | `function` | [L331-L333](../../../../../Hoshino-Backend/src/utils/media.ts#L331-L333) | Encodes audio or video into an iOS/Android-compatible mono 48kHz Ogg/Opus voice note ('ptt: true'). |
| `convertToVideoNote` | `function` | [L403-L459](../../../../../Hoshino-Backend/src/utils/media.ts#L403-L459) | Transcodes a video or looping GIF buffer into a 1:1 square H.264 MP4 suitable for circular WhatsApp Video Notes ('ptv: true'). |
| `convertStickerWebpToMp4` | `function` | [L466-L469](../../../../../Hoshino-Backend/src/utils/media.ts#L466-L469) | Converts a WhatsApp WebP sticker (animated or Sound Sticker) into an H.264 MP4 video. - Uses libvips ('sharp') to unpack animated WebP frames into GIF so ffmpeg never depends on WebP demuxers. - Loops static Sound Stickers alongside their embedded Ogg/Opus aud |
