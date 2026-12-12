---
tags: [memory, backend, baileys, utils, sticker, protobuf]
aliases: [SoundSticker, soundSticker.ts, SoundStickerCodec]
updated: 2026-12-11
---

# 🔊 WhatsApp Sound Sticker Wire Codec (`soundSticker.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts)

> [!NOTE]
> Implements WhatsApp's field-134 Sound Sticker protobuf envelope (natively mapped to `audioStickerMessage` / `StickerMessage.audioMessage` in `baileys@7.2.0` + `protococktail ^2`), `streamingSidecar` audio HMAC generation, and bidirectional `proto.Message.encode`/`decode` compatibility hooks.

---

## 🔗 Dependencies
- **External**: `node:crypto` (`createCipheriv`, `createHash`, `createHmac`, `timingSafeEqual`), `baileys` (`generateWAMessageFromContent`, `getAudioWaveform`, `getMediaKeys`, `prepareWAMessageMedia`, `proto`, `WAMessage`, `WASocket`)
- **Consumers**: [[Hoshino-Backend/modules/baileys/socket|SocketManager]], [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]], [[Hoshino-Backend/commands/utility/soundsticker|soundsticker Command]], [[Hoshino-Backend/commands/utility/swm|swm Command]]

---

## 🧬 Protobuf Wire Layout

```text
Message
 └─ 134: FutureProofMessage
      └─ 1: Message
           └─ 26: StickerMessage (WebP visual payload + metadata)
                ├─ 24: varint 0 (sound-sticker flag)
                └─ 26: AudioMessage (audio/ogg; codecs=opus + streamingSidecar)
```

---

## 📦 Exported Constants & Types
- `SOUND_STICKER_BYTES = Symbol.for("hoshino.soundStickerWrapper")`: Enumerable Symbol attaching pre-built field-134 wrapper bytes to outgoing `proto.IMessage` envelopes so object spreads (`{ ...message }`) preserve the wire payload without leaking into standard protobuf serialization.
- `STICKER_AUDIO_PROP = "soundStickerAudio"`: Property attached to decoded incoming `StickerMessage` instances when field `134` contains embedded audio.
- `StickerWithAudio`: `proto.Message.IStickerMessage & { soundStickerAudio?: proto.Message.IAudioMessage }`
- `SendSoundStickerInput`: `{ sticker: Buffer; audio: Buffer; durationMs: number; isAnimated?: boolean; quoted?: WAMessage }`
- `ResolvedDownloadableMedia`: `{ targetMsg: WAMessage; mimetype: string }`

---

## 🔧 Functions

### `buildSoundStickerWrapper(sticker, audio): Buffer`
Encodes `StickerMessage` bytes followed by field `24` (`0`) and length-delimited field `26` (`AudioMessage`), wrapped inside `Message.stickerMessage` (`26`) and `FutureProofMessage.message` (`1`).

### `readSoundSticker(messageBytes: Uint8Array): { sticker: proto.Message.IStickerMessage; audio?: proto.Message.IAudioMessage } | undefined`
Scans top-level length-delimited fields for `134 -> 1 -> 26 -> 26` and decodes the inner `StickerMessage` and embedded `AudioMessage`.

### `getStickerAudio(sticker): proto.Message.IAudioMessage | undefined`
Returns the attached `soundStickerAudio` payload (or `protococktail` native `sticker.audioMessage`) from a decoded incoming sticker, or `undefined` for ordinary stickers.

### `installSoundStickerEncoder(): void` / `installSoundStickerDecoder(): void` / `installSoundStickerCodec(): void`
- **Encoder**: Replaces `proto.Message.encode` (idempotently) to strip temporary `stickerMessage` and `audioStickerMessage` before appending raw field `134` wrapper bytes for marked messages.
- **Decoder**: Replaces `proto.Message.decode` (idempotently) to hydrate `decoded.stickerMessage` + `soundStickerAudio` from both `protococktail`'s `decoded.audioStickerMessage?.message?.stickerMessage` and raw tag `0xb2 0x08` wire scans (`readSoundSticker`).

### `createStreamingSidecar(audio, mediaKey, fileEncSha256): Promise<Buffer>`
Derives AES/HMAC keys via `getMediaKeys(..., "audio")`, re-encrypts audio to verify `fileEncSha256` with `timingSafeEqual`, and builds 10-byte truncated HMAC-SHA256 entries per `64 KiB` block.

### `uploadStickerAudio(sock, audio, durationSec): Promise<proto.Message.IAudioMessage>`
Encrypts and uploads `audio/ogg; codecs=opus` via `prepareWAMessageMedia`, attaches `streamingSidecar`, and computes optional `waveform` via `getAudioWaveform()`.

### `sendSoundSticker(sock, jid, input): Promise<WAMessage>`
Ensures codec hooks are installed, uploads WebP visual (with `getWebpDimensions()` width/height) and Ogg/Opus audio in parallel, constructs the `WAMessage` via `generateWAMessageFromContent()`, attaches `STICKER_AUDIO_PROP` on `stickerMessage` and `SOUND_STICKER_BYTES` wrapper bytes, relays via `sock.relayMessage()`, and emits an `"append"` `messages.upsert` event so `messageStore` and reply lookups (`swm`, `tovideo`, `toaudio`, `tovn`) have instant audio metadata access.

### `resolveDownloadableMediaMessage(rawMsg: WAMessage): ResolvedDownloadableMedia | null`
Unwraps nested containers (`audioStickerMessage`, `ephemeralMessage`, `viewOnceMessage*`, `deviceSentMessage`, `protocolMessage.editedMessage`, and `extractMessageContent()` templates) into a single-key `WAMessage` (`stickerMessage`, `imageMessage`, `videoMessage` for both video & `ptvMessage`, `audioMessage`, or `documentMessage`) while preserving the underlying media object reference for `reuploadRequest` mutations and inferring an accurate `mimetype`. Returns `null` cleanly if no valid media locator (`url`, `directPath`, or `thumbnailDirectPath`) is present.
