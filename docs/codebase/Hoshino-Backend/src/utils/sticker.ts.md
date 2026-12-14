---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-14
---

# `Hoshino-Backend/src/utils/sticker.ts`

**Source**: [sticker.ts](../../../../../Hoshino-Backend/src/utils/sticker.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 613
- **Symbols**: 17

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `StickerOptions` | `interface` | [L9-L18](../../../../../Hoshino-Backend/src/utils/sticker.ts#L9-L18) | `export interface StickerOptions {` |
| `SoundStickerMedia` | `interface` | [L20-L26](../../../../../Hoshino-Backend/src/utils/sticker.ts#L20-L26) | `export interface SoundStickerMedia {` |
| `SoundStickerErrorCode` | `type` | [L28-L42](../../../../../Hoshino-Backend/src/utils/sticker.ts#L28-L42) | `export type SoundStickerErrorCode =` |
| `SoundStickerConversionError` | `class` | [L34-L42](../../../../../Hoshino-Backend/src/utils/sticker.ts#L34-L42) | `export class SoundStickerConversionError extends Error {` |
| `SoundStickerConversionError.constructor` | `method` | [L37-L41](../../../../../Hoshino-Backend/src/utils/sticker.ts#L37-L41) | `constructor(code: SoundStickerErrorCode, message: string) {` |
| `STICKER_ARG_MAP` | `export` | [L44-L69](../../../../../Hoshino-Backend/src/utils/sticker.ts#L44-L69) | `export const STICKER_ARG_MAP: Record<string, Partial<StickerOptions>> = {` |
| `MediaProbeResult` | `interface` | [L76-L80](../../../../../Hoshino-Backend/src/utils/sticker.ts#L76-L80) | `interface MediaProbeResult {` |
| `probeMediaStreams` | `function` | [L85-L121](../../../../../Hoshino-Backend/src/utils/sticker.ts#L85-L121) | Inspects media streams and duration via ffprobe without decoding frames. |
| `parseStickerOptions` | `function` | [L126-L162](../../../../../Hoshino-Backend/src/utils/sticker.ts#L126-L162) | Parses command args into StickerOptions, extracting flags (crop, hq, cover, fps15, 1s..30s, etc.) and EXIF Pack/Publisher names. |
| `getWebpDimensions` | `function` | [L167-L170](../../../../../Hoshino-Backend/src/utils/sticker.ts#L167-L170) | Parses canvas width and height from a RIFF/WEBP buffer ('VP8X', 'VP8 ', or 'VP8L'), falling back to 512x512. |
| `isAnimatedWebpBuffer` | `function` | [L207-L218](../../../../../Hoshino-Backend/src/utils/sticker.ts#L207-L218) | Checks whether a WebP buffer carries an animated RIFF 'ANIM' chunk. |
| `writeExif` | `function` | [L223-L244](../../../../../Hoshino-Backend/src/utils/sticker.ts#L223-L244) | Writes WhatsApp Sticker EXIF Metadata (Pack Name & Publisher) using node-webpmux. |
| `makeSticker` | `function` | [L249-L251](../../../../../Hoshino-Backend/src/utils/sticker.ts#L249-L251) | Converts static image buffer into a 512x512 WebP WhatsApp sticker with options (crop, fit, quality, EXIF). |
| `buildAnimatedWebpWithFallback` | `function` | [L284-L292](../../../../../Hoshino-Backend/src/utils/sticker.ts#L284-L292) | `async function buildAnimatedWebpWithFallback(` |
| `extractOpusAudioFile` | `function` | [L435-L513](../../../../../Hoshino-Backend/src/utils/sticker.ts#L435-L513) | `async function extractOpusAudioFile(` |
| `makeAnimatedSticker` | `function` | [L518-L520](../../../../../Hoshino-Backend/src/utils/sticker.ts#L518-L520) | Converts video/GIF buffer into an animated 512x512 WebP WhatsApp sticker with options (crop, fps, duration, EXIF). |
| `makeSoundSticker` | `function` | [L550-L552](../../../../../Hoshino-Backend/src/utils/sticker.ts#L550-L552) | Converts a video with audio into a WhatsApp Sound Sticker bundle (animated 512x512 WebP + mono 48kHz Ogg/Opus audio). |
