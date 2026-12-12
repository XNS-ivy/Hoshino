---
id: TASK-038
status: solved
tags: [task, solved, backend, sticker, soundsticker]
aliases: [TASK-038, Raise Sticker Caps to 5MB and 30s]
created: 2026-12-11
updated: 2026-12-11
---

# ✅ `TASK-038`: Raise Animated & Sound Sticker Limits to 5 MB & Max 30s Duration

> **Status**: ✅ Solved *(awaiting live WhatsApp runtime verification)*
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Scope
1. Raise the animated WebP size cap in [[Hoshino-Backend/utils/sticker|sticker.ts]] from `850 KB` up to **`5 MB`** (`5120 KB`), and cap Sound Sticker total media (`<= 4 MB` WebP + `<= 1 MB` audio) at **`5 MB`**.
2. Remove the artificial `6.0s` (`.sticker`) and `8.0s` (`.soundsticker`) default cutoffs so animated & sound stickers retain full video duration up to **`30s`** (`MAX_STICKER_DURATION_SEC = 30`) unless explicitly shortened or trimmed in Tier 6 to fit within `5 MB`.
3. Add flexible `<1..30>s` CLI duration parsing, update `.sticker` / `.soundsticker` help text & `120_000` ms `executionTimeout`, and preserve `isAnimated: true` + `512x512` dimensions across `.sticker`, `.swm`, and [[Hoshino-Backend/modules/baileys/utils/chatConsoleHelper|chatConsoleHelper.ts]].

---

## 🧩 Related Modules
- [[Hoshino-Backend/utils/sticker|sticker.ts]]
- [[Hoshino-Backend/commands/utility/sticker|sticker command]]
- [[Hoshino-Backend/commands/utility/soundsticker|soundsticker command]]
- [[Hoshino-Backend/commands/utility/swm|swm command]]
- [[Hoshino-Backend/modules/baileys/utils/chatConsoleHelper|chatConsoleHelper.ts]]

---

## 🔧 Implemented Changes
1. **Sticker Engine (`src/utils/sticker.ts`)**: Exported `MAX_STICKER_DURATION_SEC = 30`, `MAX_STICKER_WEBP_KB = 5 * 1024`, `MAX_SOUND_STICKER_WEBP_KB = 4 * 1024`, `MAX_SOUND_AUDIO_BYTES = 1024 * 1024`, and `isAnimatedWebpBuffer()`; added `25s`/`30s` presets + `<1..30>s` token parsing in `parseStickerOptions()`; probed clip duration in `makeAnimatedSticker()` too; raised default duration to `MAX_STICKER_DURATION_SEC` bounded by actual clip length; bumped per-pass `ffmpeg` timeout to `60_000` ms.
2. **Commands & Web Console Delivery**: Updated `.sticker` (`src/commands/utility/sticker.ts`), `.soundsticker` (`src/commands/utility/soundsticker.ts`), `.swm` (`src/commands/utility/swm.ts`), and `chatConsoleHelper.ts` to use `120_000` ms timeout (`.sticker`/`.soundsticker`), advertise `1s–30s` / `<= 5 MB`, and attach `isAnimated: true` + `512x512` metadata for animated WebP payloads.
3. **Tests (`tests/stickerMediaLookup.test.ts`)**: Added test covering `5 MB` / `30s` constants, `25s` & clamped `45s` parsing, `isAnimatedWebpBuffer()`, and preserving `> 8.5s` playback on a 10s video for both `makeAnimatedSticker()` and `makeSoundSticker()`.

---

## ✅ Verification
- `bun run typecheck` (`Hoshino-Backend/`): Passed (`0` errors).
- `bunx biome lint .` (`Hoshino-Backend/`): Passed (`Checked 174 files`, `0` issues).
- `bun test` (`Hoshino-Backend/`): **`94 pass`, `0 fail`, `691 expect() calls`** across `15` test files.

---

## 🔄 Runtime Fix (`2026-12-11` Post-Test Adjustment)
- Live WhatsApp testing showed `5 MB` / `512x512@15fps` animated WebPs froze and displayed blank previews when tapped due to mobile WebP decoder limits (`~1 MB` practical ceiling).
- Tightened `MAX_STICKER_WEBP_KB` and `MAX_SOUND_STICKER_WEBP_KB` to **`950 KB`** while preserving `MAX_STICKER_DURATION_SEC = 30`, added adaptive default FPS (`15`/`10`/`8`) + `mpdecimate`/`-vsync vfr` deduplication for long clips, added `getWebpDimensions()` metadata sync across `.sticker`, `.swm`, `sendSoundSticker()`, and `chatConsoleHelper.ts`, and logged output WebP KB/dimensions/`isAnimated` in `.sticker` & `.soundsticker`.
- Re-verified: `bun run typecheck`, `bunx biome lint .` (`174` files), and `bun test` (**`94 pass`, `0 fail`, `698 expect() calls`** across `15` files).
