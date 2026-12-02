---
id: TASK-010
status: solved
tags: [task, solved, backend, utility, sticker, media, audio, video, lookup, baileys]
aliases: [TASK-010, Sticker Media & Lookup Ecosystem]
created: 2026-12-02
updated: 2026-12-02
---

# ✅ `TASK-010`: Complete Sticker, Video, Audio & Lookup Ecosystem (`utility/`)

> **Status**: ✅ Solved *(Awaiting user runtime WhatsApp verification)*
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Scope
- Delivered Category 3 `utility/` enhancements (bringing total commands from `68` to **`77`**, with `26` in `utility/`):
  1. **Clean Split & Animated/Sound Sticker Video Export**: Scoped [[Hoshino-Backend/commands/utility/toimg|toimg.ts]] strictly to PNG export and implemented dedicated [[Hoshino-Backend/commands/utility/tovideo|tovideo.ts]] (`tovideo`, `tomp4`, `togif`) backed by `sharp(..., { animated: true }).gif()` + `ffmpeg` H.264/AAC encoding (muxing embedded Sound Sticker audio back into MP4).
  2. **Sticker Watermark / Steal**: Implemented [[Hoshino-Backend/commands/utility/swm|swm.ts]] (`swm`, `take`, `wm`, `steal`, `renamepack`) preserving field-134 sound tracks via `sendSoundSticker()`.
  3. **Audio Extraction, Voice Note & Circular Video Note**: Added [[Hoshino-Backend/commands/utility/toaudio|toaudio.ts]], [[Hoshino-Backend/commands/utility/tovn|tovn.ts]] (mono 48kHz Ogg/Opus PTT + waveform), and [[Hoshino-Backend/commands/utility/toptv|toptv.ts]] (`512x512` `ptv: true` circular video notes) powered by shared [[Hoshino-Backend/utils/media|media.ts]] and [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]].
  4. **Account & Channel Lookup Suite**: Added [[Hoshino-Backend/commands/utility/getpp|getpp.ts]], [[Hoshino-Backend/commands/utility/cekwa|cekwa.ts]], [[Hoshino-Backend/commands/utility/bio|bio.ts]], and [[Hoshino-Backend/commands/utility/channelinfo|channelinfo.ts]], activating idle `contextBuilder` resolvers (`getProfilePicUrl`, `getBusinessProfile`, `getNewsletterMetadata` with invite/JID support).
  5. **Codec & Parser Parity**: Attached `STICKER_AUDIO_PROP` onto bot-sent Sound Stickers in [[Hoshino-Backend/modules/baileys/utils/soundSticker|soundSticker.ts]], added `ptvMessage` support in [[Hoshino-Backend/services/contextBuilder|contextBuilder.ts]] and [[Hoshino-Backend/modules/baileys/utils/messageParser|messageParser.ts]], and updated [[Hoshino-Backend/utils/ai|ai.ts]] command catalog.

## ✅ Verification Log
- `Hoshino-Backend`: `bun run typecheck`, `bunx biome check` (17 touched files), `bunx biome lint .` (133 files), and `bun test` (`15 pass, 0 fail, 139 expect() calls` across 4 test files including `tests/stickerMediaLookup.test.ts`).
- `docs/`: Obsidian links audited via `resolve-path.ts --audit`.
