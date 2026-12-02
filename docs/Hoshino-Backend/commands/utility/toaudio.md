---
tags: [memory, backend, commands, utility, audio, mp3]
aliases: [toaudio command, tomp3, extractaudio]
updated: 2026-12-02
---

# 🎵 `toaudio` (`toaudio.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/toaudio.ts](../../../../Hoshino-Backend/src/commands/utility/toaudio.ts)

> [!NOTE]
> Extracts audio into an `audio/mpeg` (`192kbps` MP3) file from a sent/replied video, Video Note (PTV), Voice Note, document, or Sound Sticker.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `toaudio`, `tomp3`, `extractaudio`
- **Category**: `utility`
- **Flags**: `allowedMediaTypes: ["video", "audio", "document", "text"]`, `executionTimeout: 60000`
- **Usage**: `toaudio (send/reply video or sound sticker)`, `tomp3 (replying to video or voice note)`

## ⚙️ Execution Logic
1. Extracts direct/quoted media (or Sound Sticker embedded Ogg/Opus track) via [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|resolveSourceMedia()]].
2. Encodes audio to `MP3` via [[Hoshino-Backend/utils/media|convertToMp3()]], tracking status in place via [[Hoshino-Backend/modules/baileys/utils/progressMessage|createProgressReporter()]].
3. Dispatches `{ audio: mp3Buffer, mimetype: "audio/mpeg", ptt: false, fileName }`.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]], [[Hoshino-Backend/modules/baileys/utils/progressMessage|progressMessage.ts]], [[Hoshino-Backend/utils/media|media.ts]], [[Hoshino-Backend/utils/logger|logger.ts]]
