---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts`

**Source**: [soundSticker.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 432
- **Symbols**: 17

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `MarkedSoundMessage` | `type` | [L38-L40](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L38-L40) | `type MarkedSoundMessage = proto.IMessage & {` |
| `StickerWithAudio` | `type` | [L42-L44](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L42-L44) | `export type StickerWithAudio = proto.Message.IStickerMessage & {` |
| `SendSoundStickerInput` | `interface` | [L46-L52](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L46-L52) | `export interface SendSoundStickerInput {` |
| `encodeVarint` | `function` | [L54-L66](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L54-L66) | `function encodeVarint(value: number): Buffer {` |
| `encodeVarintField` | `function` | [L68-L70](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L68-L70) | `function encodeVarintField(fieldNumber: number, value: number): Buffer {` |
| `encodeLengthField` | `function` | [L72-L78](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L72-L78) | `function encodeLengthField(fieldNumber: number, payload: Uint8Array): Buffer {` |
| `extractTopLevelLengthFields` | `function` | [L80-L130](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L80-L130) | `function extractTopLevelLengthFields(` |
| `findFieldBytes` | `function` | [L132-L139](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L132-L139) | `function findFieldBytes(` |
| `buildSoundStickerWrapper` | `function` | [L145-L159](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L145-L159) | Encodes the inner FutureProofMessage payload for WhatsApp's field-134 Sound Sticker envelope: FutureProofMessage (1) -> Message.stickerMessage (26) -> StickerMessage + field 24 (0) + field 26 (AudioMessage). |
| `readSoundSticker` | `function` | [L164-L168](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L164-L168) | Parses an incoming raw Message payload containing field 134 -> 1 -> 26 (StickerMessage + nested field 26 AudioMessage). |
| `getStickerAudio` | `function` | [L191-L195](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L191-L195) | Extracts the attached AudioMessage from a decoded incoming Sound Sticker, if present. |
| `installSoundStickerEncoder` | `function` | [L204-L222](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L204-L222) | Installs a proto.Message.encode hook that emits field 134 instead of top-level field 26 for messages marked with SOUND_STICKER_BYTES while keeping Baileys mediatype="sticker" detection intact. |
| `installSoundStickerDecoder` | `function` | [L228-L265](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L228-L265) | Installs a proto.Message.decode hook so incoming field-134 sound stickers decode into stickerMessage with attached audio metadata instead of being dropped as empty messages. |
| `installSoundStickerCodec` | `function` | [L270-L273](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L270-L273) | Idempotently installs both Sound Sticker encode and decode protobuf hooks. |
| `createStreamingSidecar` | `function` | [L279-L327](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L279-L327) | Generates the WhatsApp streamingSidecar (10-byte truncated HMAC-SHA256 per 64 KiB encrypted chunk) required by mobile clients to play audio embedded inside a Sound Sticker. |
| `uploadStickerAudio` | `function` | [L332-L366](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L332-L366) | Encrypts and uploads the Ogg/Opus sound sticker audio track and attaches its streamingSidecar. |
| `sendSoundSticker` | `function` | [L372-L431](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts#L372-L431) | Uploads visual WebP and Ogg/Opus audio in parallel, wraps them in WhatsApp's field-134 envelope, and relays the resulting Sound Sticker message to the chat. |
