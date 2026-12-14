---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-14
---

# `Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts`

**Source**: [soundSticker.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 588
- **Symbols**: 23

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `MarkedSoundMessage` | `type` | [L41-L43](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L41-L43) | `type MarkedSoundMessage = proto.IMessage & {` |
| `StickerWithAudio` | `type` | [L45-L47](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L45-L47) | `export type StickerWithAudio = proto.Message.IStickerMessage & {` |
| `SendSoundStickerInput` | `interface` | [L49-L55](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L49-L55) | `export interface SendSoundStickerInput {` |
| `encodeVarint` | `function` | [L57-L69](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L57-L69) | `function encodeVarint(value: number): Buffer {` |
| `encodeVarintField` | `function` | [L71-L73](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L71-L73) | `function encodeVarintField(fieldNumber: number, value: number): Buffer {` |
| `encodeLengthField` | `function` | [L75-L81](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L75-L81) | `function encodeLengthField(fieldNumber: number, payload: Uint8Array): Buffer {` |
| `extractTopLevelLengthFields` | `function` | [L83-L133](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L83-L133) | `function extractTopLevelLengthFields(` |
| `findFieldBytes` | `function` | [L135-L142](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L135-L142) | `function findFieldBytes(` |
| `buildSoundStickerWrapper` | `function` | [L148-L162](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L148-L162) | Encodes the inner FutureProofMessage payload for WhatsApp's field-134 Sound Sticker envelope: FutureProofMessage (1) -> Message.stickerMessage (26) -> StickerMessage + field 24 (0) + field 26 (AudioMessage). |
| `readSoundSticker` | `function` | [L167-L171](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L167-L171) | Parses an incoming raw Message payload containing field 134 -> 1 -> 26 (StickerMessage + nested field 26 AudioMessage). |
| `getStickerAudio` | `function` | [L195-L203](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L195-L203) | Extracts the attached AudioMessage from a decoded incoming Sound Sticker, checking both the custom field-134 wire attachment property and protococktail's native 'StickerMessage.audioMessage'. |
| `installSoundStickerEncoder` | `function` | [L212-L234](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L212-L234) | Installs a proto.Message.encode hook that emits field 134 instead of top-level field 26 for messages marked with SOUND_STICKER_BYTES while keeping Baileys mediatype="sticker" detection intact. |
| `installSoundStickerDecoder` | `function` | [L240-L285](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L240-L285) | Installs a proto.Message.decode hook so incoming field-134 sound stickers decode into stickerMessage with attached audio metadata instead of being dropped as empty messages. |
| `installSoundStickerCodec` | `function` | [L290-L293](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L290-L293) | Idempotently installs both Sound Sticker encode and decode protobuf hooks. |
| `createStreamingSidecar` | `function` | [L299-L347](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L299-L347) | Generates the WhatsApp streamingSidecar (10-byte truncated HMAC-SHA256 per 64 KiB encrypted chunk) required by mobile clients to play audio embedded inside a Sound Sticker. |
| `uploadStickerAudio` | `function` | [L352-L386](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L352-L386) | Encrypts and uploads the Ogg/Opus sound sticker audio track and attaches its streamingSidecar. |
| `sendSoundSticker` | `function` | [L392-L452](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L392-L452) | Uploads visual WebP and Ogg/Opus audio in parallel, wraps them in WhatsApp's field-134 envelope, and relays the resulting Sound Sticker message to the chat. |
| `ResolvedDownloadableMedia` | `interface` | [L454-L457](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L454-L457) | `export interface ResolvedDownloadableMedia {` |
| `MediaPayloadCandidate` | `type` | [L459-L464](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L459-L464) | `type MediaPayloadCandidate = {` |
| `hasDownloadableMediaLocator` | `function` | [L466-L468](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L466-L468) | `function hasDownloadableMediaLocator(media: MediaPayloadCandidate): boolean {` |
| `withDownloadMediaKeys` | `function` | [L470-L475](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L470-L475) | `function withDownloadMediaKeys<T extends MediaPayloadCandidate>(media: T): T {` |
| `unwrapDownloadableContainer` | `function` | [L477-L498](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L477-L498) | `function unwrapDownloadableContainer(` |
| `resolveDownloadableMediaMessage` | `function` | [L504-L587](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L504-L587) | Unwraps nested WhatsApp containers ('audioStickerMessage', 'ephemeralMessage', 'deviceSentMessage', and template messages) into a single-key 'WAMessage' compatible with Baileys 'downloadMediaMessage'. |
