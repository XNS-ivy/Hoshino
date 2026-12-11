---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/utils/sticker.ts`

**Source**: [sticker.ts](../../../../../Hoshino-Backend/src/utils/sticker.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 551
- **Symbols**: 16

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
| `isAnimatedWebpBuffer` | `function` | [L167-L178](../../../../../Hoshino-Backend/src/utils/sticker.ts#L167-L178) | Checks whether a WebP buffer carries an animated RIFF 'ANIM' chunk. |
| `writeExif` | `function` | [L183-L204](../../../../../Hoshino-Backend/src/utils/sticker.ts#L183-L204) | Writes WhatsApp Sticker EXIF Metadata (Pack Name & Publisher) using node-webpmux. |
| `makeSticker` | `function` | [L209-L211](../../../../../Hoshino-Backend/src/utils/sticker.ts#L209-L211) | Converts static image buffer into a 512x512 WebP WhatsApp sticker with options (crop, fit, quality, EXIF). |
| `buildAnimatedWebpWithFallback` | `function` | [L244-L252](../../../../../Hoshino-Backend/src/utils/sticker.ts#L244-L252) | `async function buildAnimatedWebpWithFallback(` |
| `extractOpusAudioFile` | `function` | [L373-L451](../../../../../Hoshino-Backend/src/utils/sticker.ts#L373-L451) | `async function extractOpusAudioFile(` |
| `makeAnimatedSticker` | `function` | [L456-L458](../../../../../Hoshino-Backend/src/utils/sticker.ts#L456-L458) | Converts video/GIF buffer into an animated 512x512 WebP WhatsApp sticker with options (crop, fps, duration, EXIF). |
| `makeSoundSticker` | `function` | [L488-L490](../../../../../Hoshino-Backend/src/utils/sticker.ts#L488-L490) | Converts a video with audio into a WhatsApp Sound Sticker bundle (animated 512x512 WebP + mono 48kHz Ogg/Opus audio). |
