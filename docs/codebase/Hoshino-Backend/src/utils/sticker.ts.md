---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/utils/sticker.ts`

**Source**: [sticker.ts](../../../../../Hoshino-Backend/src/utils/sticker.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 497
- **Symbols**: 15

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `StickerOptions` | `interface` | [L9-L18](../../../../../Hoshino-Backend/src/utils/sticker.ts#L9-L18) | `export interface StickerOptions {` |
| `SoundStickerMedia` | `interface` | [L20-L26](../../../../../Hoshino-Backend/src/utils/sticker.ts#L20-L26) | `export interface SoundStickerMedia {` |
| `SoundStickerErrorCode` | `type` | [L28-L42](../../../../../Hoshino-Backend/src/utils/sticker.ts#L28-L42) | `export type SoundStickerErrorCode =` |
| `SoundStickerConversionError` | `class` | [L34-L42](../../../../../Hoshino-Backend/src/utils/sticker.ts#L34-L42) | `export class SoundStickerConversionError extends Error {` |
| `SoundStickerConversionError.constructor` | `method` | [L37-L41](../../../../../Hoshino-Backend/src/utils/sticker.ts#L37-L41) | `constructor(code: SoundStickerErrorCode, message: string) {` |
| `STICKER_ARG_MAP` | `export` | [L44-L67](../../../../../Hoshino-Backend/src/utils/sticker.ts#L44-L67) | `export const STICKER_ARG_MAP: Record<string, Partial<StickerOptions>> = {` |
| `MediaProbeResult` | `interface` | [L72-L76](../../../../../Hoshino-Backend/src/utils/sticker.ts#L72-L76) | `interface MediaProbeResult {` |
| `probeMediaStreams` | `function` | [L81-L117](../../../../../Hoshino-Backend/src/utils/sticker.ts#L81-L117) | Inspects media streams and duration via ffprobe without decoding frames. |
| `parseStickerOptions` | `function` | [L122-L147](../../../../../Hoshino-Backend/src/utils/sticker.ts#L122-L147) | Parses command args into StickerOptions, extracting flags (crop, hq, cover, fps15, etc.) and EXIF Pack/Publisher names. |
| `writeExif` | `function` | [L152-L173](../../../../../Hoshino-Backend/src/utils/sticker.ts#L152-L173) | Writes WhatsApp Sticker EXIF Metadata (Pack Name & Publisher) using node-webpmux. |
| `makeSticker` | `function` | [L178-L180](../../../../../Hoshino-Backend/src/utils/sticker.ts#L178-L180) | Converts static image buffer into a 512x512 WebP WhatsApp sticker with options (crop, fit, quality, EXIF). |
| `buildAnimatedWebpWithFallback` | `function` | [L213-L219](../../../../../Hoshino-Backend/src/utils/sticker.ts#L213-L219) | `async function buildAnimatedWebpWithFallback(` |
| `extractOpusAudioFile` | `function` | [L330-L408](../../../../../Hoshino-Backend/src/utils/sticker.ts#L330-L408) | `async function extractOpusAudioFile(` |
| `makeAnimatedSticker` | `function` | [L413-L415](../../../../../Hoshino-Backend/src/utils/sticker.ts#L413-L415) | Converts video/GIF buffer into an animated 512x512 WebP WhatsApp sticker with options (crop, fps, duration, EXIF). |
| `makeSoundSticker` | `function` | [L442-L444](../../../../../Hoshino-Backend/src/utils/sticker.ts#L442-L444) | Converts a video with audio into a WhatsApp Sound Sticker bundle (animated 512x512 WebP + mono 48kHz Ogg/Opus audio). |
