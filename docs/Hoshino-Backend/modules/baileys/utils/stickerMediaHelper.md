---
tags: [memory, backend, baileys, utils, sticker, media, lookup]
aliases: [StickerMediaHelper, stickerMediaHelper.ts, resolveQuotedSticker, resolveSourceMedia]
updated: 2026-12-11
---

# 🧰 Sticker, Media & Lookup Helper (`stickerMediaHelper.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts)

> [!NOTE]
> Shared resolution and formatting helper bridging WhatsApp sticker decoding (including recovering cached/embedded Sound Sticker field-134 audio tracks), direct/quoted media extraction, phone/JID target resolution, WhatsApp Business/Bio formatting, and Channel metadata parsing.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/modules/baileys/socket|messageStore]], [[Hoshino-Backend/modules/baileys/utils/soundSticker|soundSticker.ts]], [[Hoshino-Backend/repositories/command.repository|commandRepository]]
- **External**: `baileys` (`downloadContentFromMessage`, `downloadMediaMessage`, `jidNormalizedUser`, `normalizeMessageContent`, `proto`), `sharp`
- **Consumers**: [[Hoshino-Backend/commands/utility/toimg|toimg.ts]], [[Hoshino-Backend/commands/utility/tovideo|tovideo.ts]], [[Hoshino-Backend/commands/utility/swm|swm.ts]], [[Hoshino-Backend/commands/utility/toaudio|toaudio.ts]], [[Hoshino-Backend/commands/utility/tovn|tovn.ts]], [[Hoshino-Backend/commands/utility/toptv|toptv.ts]], [[Hoshino-Backend/commands/utility/getpp|getpp.ts]], [[Hoshino-Backend/commands/utility/cekwa|cekwa.ts]], [[Hoshino-Backend/commands/utility/bio|bio.ts]], [[Hoshino-Backend/commands/utility/channelinfo|channelinfo.ts]]

---

## 📦 Exported Interfaces & Functions

- **`ResolvedStickerTarget`**: `{ buffer, isAnimated, audioMessage?, downloadAudioBuffer() }`
- **`ResolvedSourceMedia`**: `{ kind, buffer, mimetype, stickerTarget? }`
- **`ResolvedLookupTarget`**: `{ targetJid, pnJid, displayNumber }`

### Functions
1. **`resolveQuotedSticker(ctx, store?)`**: Extracts replied `stickerMessage` (including `audioStickerMessage.message.stickerMessage` under `protococktail`) from both the reply stub and cached `messageStore` full `WAMessage`, unwraps cached envelopes via `resolveDownloadableMediaMessage()` before `downloadMediaMessage()`, downloads WebP bytes, checks animation frames via `sharp`, and exposes `downloadAudioBuffer()` (`downloadContentFromMessage(audioMessage, "audio")`) for Sound Stickers.
2. **`resolveSourceMedia(ctx, allowedKinds, store?)`**: Extracts binary media (`image` / `video` / `audio` / `sticker` / `document`) from the current message or quoted message with `reuploadRequest` fallback.
3. **`normalizeLookupPhone(rawInput)`**: Maps bare/formatted/Indonesian (`08...` -> `62...`) phone inputs to clean E.164 digits (`7–16` chars).
4. **`resolveLookupTargetJid(args, ctx)`**: Resolves lookup targets from `@mentions`, quoted `senderJid`, phone args, or `ctx.senderJid`, resolving `@lid` -> `@s.whatsapp.net` PN via `lidMapping.getPNForLID()`.
5. **`parseNewsletterTarget(rawInput)`** & **`formatNewsletterSummary(rawMeta)`**: Extracts Channel invite code or `@newsletter` JID and formats both flat `NewsletterMetadata` and nested `thread_metadata` payloads.
6. **`formatUserBioSummary(params)`**: Renders WhatsApp About/Bio status (`fetchStatus`), privacy notices, and Business Profile details (`category`, `description`, `address`, `email`, `website`).
