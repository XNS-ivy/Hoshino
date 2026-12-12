---
tags: [memory, backend, baileys, utils, web-console, chat]
aliases: [ChatConsoleHelper, chatConsoleHelper.ts]
updated: 2026-12-11
---

# 💬 Web Console Chat Helper (`chatConsoleHelper.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts)

> [!NOTE]
> Isolates pure Web Console payload parsing, base64/HTTP media decoding, Sticker/Ogg-Opus Voice Note transcoding dispatch, Poll builder validation, quoted-message resolution, strict `LastMessageList` generation for `sock.chatModify`, and mute timestamp normalization.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/repositories/message.repository|messageRepository]], [[Hoshino-Backend/utils/media|convertToVoiceNote]], [[Hoshino-Backend/utils/sticker|makeSticker / makeAnimatedSticker / isAnimatedWebpBuffer]], [[Hoshino-Backend/modules/baileys/socket|findStoredMessage]]
- **External**: `baileys` (`AnyMessageContent`, `MinimalMessage`, `WAMessage`, `WAMessageKey`, `getAudioWaveform`, `isJidGroup`, `jidNormalizedUser`), `sharp`

---

## 📦 Types & Constants
- `MAX_WEB_MEDIA_BYTES = 25 * 1024 * 1024` (25 MB bound for uploaded base64 & fetched HTTP media)
- `ComposerSendType`: `"text" | "image" | "video" | "document" | "sticker" | "audio" | "location" | "contact" | "poll"`
- `WebConsoleSendRequest`: Envelope for all 9 composer modes supporting `mediaUrl`, `mediaBase64`, `ptt`, `gifPlayback`, `packname`, `publisher`, `location`, `contact`, `poll`, and `quotedMsgId`.

---

## 🔧 Functions
- **`normalizeRecipientJid(recipient: string): string`** — Normalizes phone digits or full JID strings into `@s.whatsapp.net` or group/newsletter JIDs.
- **`parseDataUrlOrBase64(input: string)`** — Extracts optional MIME type and validates buffer size (`<= 25 MB`) from `data:<mime>;base64,...` URIs or raw base64 strings.
- **`validateHttpMediaUrl(rawUrl: string): string`** — Delegates to [[Hoshino-Backend/utils/networkGuard|assertSafeExternalUrl]] to enforce strictly `http:` / `https:` URLs targeting non-private hosts (`fetchBoundedBuffer` enforces 25 MB limit and 15s timeout).
- **`isAnimatedMediaInput(buffer: Buffer, mimetype?: string, fileName?: string): boolean`** — Detects GIF, MP4, MOV, WebM inputs by MIME, extension, or header bytes.
- **`buildOutgoingMessageContent(input: WebConsoleSendRequest): Promise<AnyMessageContent>`** — Translates Web Console payloads into Baileys `AnyMessageContent`:
  - `sticker`: Auto-converts images, GIFs, animated WebP (`sharp.metadata().pages > 1`), or videos (up to `30s` / `<= 950 KB` WebP) via `makeAnimatedSticker` / `makeSticker` with EXIF metadata and preserves `isAnimated` (`isAnimatedWebpBuffer()`) + actual `getWebpDimensions()` dimensions.
  - `audio`: Transcodes voice notes (`ptt !== false`) via `convertToVoiceNote()` to mono 48kHz Ogg/Opus + `getAudioWaveform()`.
  - `poll`: Enforces non-empty question + 2–12 trimmed options + `selectableCount`.
- **`buildQuotedWAMessage(agentId, quotedMsgId, jid): Promise<WAMessage | undefined>`** — Looks up `findStoredMessage()` in RAM first, falling back to `messageRepository.getMessageById()`.
- **`resolveTargetMessageKey(jid, msgId, fallbackRecord): WAMessageKey`** — Resolves full `WAMessageKey` (`remoteJid`, `id`, `fromMe`, normalized `participant`) from store or DB row.
- **`buildLastMessageListForChat(jid, messages): MinimalMessage[] | null`** — Filters candidates requiring non-zero `messageTimestamp` and valid group `participant` when `!fromMe`, returning `[latest]` (`null` when empty so malformed `chatModify` calls never hit WhatsApp servers).
- **`resolveMuteSettings(muteDurationMs: number | null)`** — Converts duration offsets into Baileys `modMute` + `muteUntil` (`Date.now() + durationMs` or `null`).
- **`normalizeIncomingMuteEndTime(raw)`** — Normalizes WhatsApp app-state `muteEndTimestamp` (seconds, duration offset, or epoch ms; `< 0` preserved as `-1`).
