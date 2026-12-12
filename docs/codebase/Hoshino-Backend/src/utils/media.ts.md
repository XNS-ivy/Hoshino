---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/utils/media.ts`

**Source**: [media.ts](../../../../../Hoshino-Backend/src/utils/media.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 654
- **Symbols**: 11

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `SniffedMediaResult` | `interface` | [L10-L13](../../../../../Hoshino-Backend/src/utils/media.ts#L10-L13) | `export interface SniffedMediaResult {` |
| `sniffMediaBuffer` | `function` | [L30-L156](../../../../../Hoshino-Backend/src/utils/media.ts#L30-L156) | Inspects binary magic bytes and HTTP response headers to reliably classify downloaded image vs video buffers and reject HTML/JSON error pages before WhatsApp dispatch. |
| `NormalizedWhatsappImage` | `interface` | [L158-L163](../../../../../Hoshino-Backend/src/utils/media.ts#L158-L163) | `export interface NormalizedWhatsappImage {` |
| `normalizeImageForWhatsapp` | `function` | [L171-L223](../../../../../Hoshino-Backend/src/utils/media.ts#L171-L223) | Validates an image buffer and converts modern formats ('webp', 'avif', 'heic', 'gif') into WhatsApp-compatible JPEG so thumbnail generation and mobile rendering never fail. |
| `detectExtension` | `function` | [L228-L250](../../../../../Hoshino-Backend/src/utils/media.ts#L228-L250) | Detects the media format/extension from buffer magic bytes. |
| `runFfmpegCommand` | `function` | [L252-L255](../../../../../Hoshino-Backend/src/utils/media.ts#L252-L255) | `async function runFfmpegCommand(` |
| `transcodeForWhatsapp` | `function` | [L275-L345](../../../../../Hoshino-Backend/src/utils/media.ts#L275-L345) | Transcodes a video or GIF buffer into a standard WhatsApp-compatible MP4 format. - Auto-detects input format (raw .gif, .mp4, .webp) to prevent demuxer failures - Forces H.264 (libx264) Baseline Profile Level 3.0 and yuv420p pixel format - Normalizes dimension |
| `convertToMp3` | `function` | [L350-L393](../../../../../Hoshino-Backend/src/utils/media.ts#L350-L393) | Extracts or converts an audio/video buffer into a 192kbps MP3 buffer ('audio/mpeg'). |
| `convertToVoiceNote` | `function` | [L398-L400](../../../../../Hoshino-Backend/src/utils/media.ts#L398-L400) | Encodes audio or video into an iOS/Android-compatible mono 48kHz Ogg/Opus voice note ('ptt: true'). |
| `convertToVideoNote` | `function` | [L470-L526](../../../../../Hoshino-Backend/src/utils/media.ts#L470-L526) | Transcodes a video or looping GIF buffer into a 1:1 square H.264 MP4 suitable for circular WhatsApp Video Notes ('ptv: true'). |
| `convertStickerWebpToMp4` | `function` | [L533-L536](../../../../../Hoshino-Backend/src/utils/media.ts#L533-L536) | Converts a WhatsApp WebP sticker (animated or Sound Sticker) into an H.264 MP4 video. - Uses libvips ('sharp') to unpack animated WebP frames into GIF so ffmpeg never depends on WebP demuxers. - Loops static Sound Stickers alongside their embedded Ogg/Opus aud |
