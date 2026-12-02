---
id: TASK-005
status: solved
tags: [task, solved, backend, baileys, sticker, protobuf]
aliases: [TASK-005, Native WhatsApp Sound Stickers]
created: 2026-12-02
updated: 2026-12-02
---

# ✅ `TASK-005`: Native WhatsApp Sound Stickers from Video with Audio

> **Status**: ✅ Solved (Unit tests, typecheck & lint passed; live WhatsApp delivery pending runtime verification)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Scope
- Enable Hoshino to convert incoming/quoted videos containing an audio track directly into native WhatsApp **Sound Stickers** (animated 512x512 WebP sticker paired with an Ogg/Opus audio clip) via a dedicated utility command (`soundsticker`, triggers `soundsticker`, `ssticker`, `ss`, `stikersuara`, `stickeraudio`).
- Install a non-invasive `proto.Message.decode` hook so incoming native sound stickers (`Message.134 -> 1 -> 26 -> 26`) decode into `stickerMessage` with attached audio metadata instead of arriving as empty messages in `baileys@7.0.0-rc14`.

## 🧩 Related Modules
- [[Hoshino-Backend/utils/sticker|Sticker Engine (`sticker.ts`)]]
- [[Hoshino-Backend/modules/baileys/utils/soundSticker|SoundSticker Codec (`soundSticker.ts`)]]
- [[Hoshino-Backend/modules/baileys/socket|SocketManager (`socket.ts`)]]
- [[Hoshino-Backend/commands/utility/soundsticker|soundsticker Command (`soundsticker.ts`)]]

## 🧬 Protocol & Data Sources (`baileys@7.0.0-rc14` / `WAProto` Field `134`)
- Installed `baileys@7.0.0-rc14` (`WAProto.proto` WA Web `2.3000.1029496320`) defines `Message` fields only up to `114` (`pollResultSnapshotMessageV3`).
- Native WhatsApp Sound Stickers use top-level `Message` field `134` (`FutureProofMessage` wrapper):
  - `Message` -> `134` (`FutureProofMessage`) -> `1` (`Message`) -> `26` (`StickerMessage`) with `24: varint 0` and `26` (`AudioMessage` encoded with `mimetype: "audio/ogg; codecs=opus"`, `seconds`, optional `waveform`, and AES-CBC/HMAC-SHA256 `streamingSidecar`).
- Media conversion relies on local `ffmpeg` + `ffprobe` (`9.1`), `sharp`, and `node-webpmux` (zero new npm dependencies).
- Database schema changes: None required (`"append"` `messages.upsert` keeps `messageStore` retry caching and `public.messages` synchronized).

## 🏗️ Module & Command Design
- **`Hoshino-Backend/src/utils/sticker.ts`**: Added `ffprobe` stream inspection (`probeMediaStreams`), refactored the 6-tier animated WebP ladder into a shared helper reused by both `makeAnimatedSticker()` and `makeSoundSticker()`, extracted mono 48kHz Ogg/Opus (`-map 0:a:0 -vn -sn -dn -c:a libopus -b:a 64k`, `32k` fallback if `> 900 KB`) matched to rendered duration, and expanded `STICKER_ARG_MAP` with `10s`, `15s`, `20s`.
- **`Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts`**: Implemented `buildSoundStickerWrapper()`, `readSoundSticker()`, idempotent `installSoundStickerCodec()` (`proto.Message.encode` & `proto.Message.decode`), `createStreamingSidecar()` using `getMediaKeys(..., "audio")`, `uploadStickerAudio()`, and `sendSoundSticker()`.
- **`Hoshino-Backend/src/modules/baileys/socket.ts`**: Invoked `installSoundStickerCodec()` inside `initDatabase()` / `startSock()`.
- **`Hoshino-Backend/src/commands/utility/soundsticker.ts`**: Single-responsibility `ICommand` handling direct or quoted videos (`allowedMediaTypes: ["video", "document", "text"]`, `executionTimeout: 60_000`).

## 🛡️ Edge Cases & Guardrails
- Rejects silent videos (`NO_AUDIO_TRACK`) with a hint to use `.sticker` instead.
- Guards Ogg/Opus size (`<= 900 KB`) and animated WebP size (`<= 850 KB`), keeping audio duration synchronized if Tier 6 trims frames.
- Strips stray metadata/cover-art streams (`-map_metadata -1`) and normalizes PTS (`aresample=async=1:first_pts=0`).
- Uses enumerable `Symbol.for(...)` (`SOUND_STICKER_BYTES`) so object spreads and `deviceSentMessage` wrapping preserve the wire payload cleanly.
