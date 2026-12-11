---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts`

**Source**: [soundSticker.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 586
- **Symbols**: 23

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `MarkedSoundMessage` | `type` | [L40-L42](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L40-L42) | `type MarkedSoundMessage = proto.IMessage & {` |
| `StickerWithAudio` | `type` | [L44-L46](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L44-L46) | `export type StickerWithAudio = proto.Message.IStickerMessage & {` |
| `SendSoundStickerInput` | `interface` | [L48-L54](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L48-L54) | `export interface SendSoundStickerInput {` |
| `encodeVarint` | `function` | [L56-L68](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L56-L68) | `function encodeVarint(value: number): Buffer {` |
| `encodeVarintField` | `function` | [L70-L72](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L70-L72) | `function encodeVarintField(fieldNumber: number, value: number): Buffer {` |
| `encodeLengthField` | `function` | [L74-L80](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L74-L80) | `function encodeLengthField(fieldNumber: number, payload: Uint8Array): Buffer {` |
| `extractTopLevelLengthFields` | `function` | [L82-L132](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L82-L132) | `function extractTopLevelLengthFields(` |
| `findFieldBytes` | `function` | [L134-L141](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L134-L141) | `function findFieldBytes(` |
| `buildSoundStickerWrapper` | `function` | [L147-L161](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L147-L161) | Encodes the inner FutureProofMessage payload for WhatsApp's field-134 Sound Sticker envelope: FutureProofMessage (1) -> Message.stickerMessage (26) -> StickerMessage + field 24 (0) + field 26 (AudioMessage). |
| `readSoundSticker` | `function` | [L166-L170](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L166-L170) | Parses an incoming raw Message payload containing field 134 -> 1 -> 26 (StickerMessage + nested field 26 AudioMessage). |
| `getStickerAudio` | `function` | [L194-L202](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L194-L202) | Extracts the attached AudioMessage from a decoded incoming Sound Sticker, checking both the custom field-134 wire attachment property and protococktail's native 'StickerMessage.audioMessage'. |
| `installSoundStickerEncoder` | `function` | [L211-L233](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L211-L233) | Installs a proto.Message.encode hook that emits field 134 instead of top-level field 26 for messages marked with SOUND_STICKER_BYTES while keeping Baileys mediatype="sticker" detection intact. |
| `installSoundStickerDecoder` | `function` | [L239-L284](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L239-L284) | Installs a proto.Message.decode hook so incoming field-134 sound stickers decode into stickerMessage with attached audio metadata instead of being dropped as empty messages. |
| `installSoundStickerCodec` | `function` | [L289-L292](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L289-L292) | Idempotently installs both Sound Sticker encode and decode protobuf hooks. |
| `createStreamingSidecar` | `function` | [L298-L346](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L298-L346) | Generates the WhatsApp streamingSidecar (10-byte truncated HMAC-SHA256 per 64 KiB encrypted chunk) required by mobile clients to play audio embedded inside a Sound Sticker. |
| `uploadStickerAudio` | `function` | [L351-L385](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L351-L385) | Encrypts and uploads the Ogg/Opus sound sticker audio track and attaches its streamingSidecar. |
| `sendSoundSticker` | `function` | [L391-L450](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L391-L450) | Uploads visual WebP and Ogg/Opus audio in parallel, wraps them in WhatsApp's field-134 envelope, and relays the resulting Sound Sticker message to the chat. |
| `ResolvedDownloadableMedia` | `interface` | [L452-L455](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L452-L455) | `export interface ResolvedDownloadableMedia {` |
| `MediaPayloadCandidate` | `type` | [L457-L462](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L457-L462) | `type MediaPayloadCandidate = {` |
| `hasDownloadableMediaLocator` | `function` | [L464-L466](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L464-L466) | `function hasDownloadableMediaLocator(media: MediaPayloadCandidate): boolean {` |
| `withDownloadMediaKeys` | `function` | [L468-L473](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L468-L473) | `function withDownloadMediaKeys<T extends MediaPayloadCandidate>(media: T): T {` |
| `unwrapDownloadableContainer` | `function` | [L475-L496](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L475-L496) | `function unwrapDownloadableContainer(` |
| `resolveDownloadableMediaMessage` | `function` | [L502-L585](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L502-L585) | Unwraps nested WhatsApp containers ('audioStickerMessage', 'ephemeralMessage', 'deviceSentMessage', and template messages) into a single-key 'WAMessage' compatible with Baileys 'downloadMediaMessage'. |
