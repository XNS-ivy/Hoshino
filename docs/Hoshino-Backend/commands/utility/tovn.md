---
tags: [memory, backend, commands, utility, audio, ptt, voicenote]
aliases: [tovn command, ptt, voicenote]
updated: 2026-12-02
---

# 🎤 `tovn` (`tovn.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/tovn.ts](../../../../Hoshino-Backend/src/commands/utility/tovn.ts)

> [!NOTE]
> Converts any audio file, video, or Sound Sticker track into a native WhatsApp Voice Note (`ptt: true`, mono 48kHz Ogg/Opus + computed waveform) compatible across Android and iOS clients.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `tovn`, `ptt`, `voicenote`
- **Category**: `utility`
- **Flags**: `allowedMediaTypes: ["audio", "video", "document", "text"]`, `executionTimeout: 60000`
- **Usage**: `tovn (send/reply audio, video, or sound sticker)`, `ptt (replying to MP3 or video)`

## ⚙️ Execution Logic
1. Resolves direct/quoted audio, video, document, or Sound Sticker audio via [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|resolveSourceMedia()]].
2. Converts audio via [[Hoshino-Backend/utils/media|convertToVoiceNote()]] and computes waveform visualization via Baileys `getAudioWaveform()`.
3. Dispatches `{ audio: buffer, mimetype: "audio/ogg; codecs=opus", ptt: true, seconds, waveform }` and updates progress bubble in place.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]], [[Hoshino-Backend/modules/baileys/utils/progressMessage|progressMessage.ts]], [[Hoshino-Backend/utils/media|media.ts]], [[Hoshino-Backend/utils/logger|logger.ts]], `baileys`
