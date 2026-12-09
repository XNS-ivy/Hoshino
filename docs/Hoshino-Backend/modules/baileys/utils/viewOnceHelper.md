---
tags: [memory, backend, baileys, utils, viewonce]
aliases: [ViewOnceHelper, viewOnceHelper.ts, unwrapViewOnceContainer, revealViewOnceMedia]
updated: 2026-12-09
---

# 🔓 Baileys ViewOnce Helper (`viewOnceHelper.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts)

> [!NOTE]
> Shared ViewOnce unwrapping, media stream download, and forwarding utility consumed cleanly by both the manual [[Hoshino-Backend/commands/utility/viewonce|viewonce command]] (`strictViewOnceOnly: false`) and passive group [[Hoshino-Backend/modules/baileys/utils/groupModeration|Anti-ViewOnce moderation]] (`strictViewOnceOnly: true`).

---

## 🔗 Dependencies
- **External**: `baileys` (`downloadMediaMessage`, `getUrlFromDirectPath`, `proto`, `WAMessage`, `WASocket`)
- **Consumers**: [[Hoshino-Backend/commands/utility/viewonce|viewonce.ts]], [[Hoshino-Backend/modules/baileys/utils/groupModeration|groupModeration.ts]]

---

## 📦 Interfaces
- **`UnwrappedViewOnceMedia`**: `{ hasExplicitViewOnceWrapperOrFlag: boolean; innerMessage: Record<string, unknown>; imageMsg?: Record<string, unknown>; videoMsg?: Record<string, unknown>; audioMsg?: Record<string, unknown>; documentMsg?: Record<string, unknown>; isPtvVideo: boolean }`
- **`RevealViewOnceOptions`**: `{ sock, chatJid, sourceKey, rawMessageObj, quotedMsg?, quotedCaption?, strictViewOnceOnly, headerPrefix?, fallbackCaption?, mentions? }`

---

## 🔧 Functions

### `hasValidMediaKey(mediaKey: unknown): boolean`
Validates that a WhatsApp `mediaKey` contains non-empty cryptographic bytes (supporting `Uint8Array`, `Buffer`, `number[]`, serialized `{ type: "Buffer", data }`, or non-empty base64 string) before passing payloads to Baileys decryption.

### `unwrapViewOnceContainer(rawMessageObj): UnwrappedViewOnceMedia | null`
Iteratively unwraps up to 6 wrapper layers (`ephemeralMessage`, `viewOnceMessage`, `viewOnceMessageV2`, `viewOnceMessageV2Extension`, `associatedChildMessage`, `deviceSentMessage`, `editedMessage`, `groupStatusMessage*`, `documentWithCaptionMessage`), detecting `imageMessage`, `videoMessage`, `ptvMessage` (Circular Video Notes), `audioMessage`, and `documentMessage` plus `hasExplicitViewOnceWrapperOrFlag`.

### `selectBestViewOnceCandidate(quoted, stored?): { key, message }`
Scores quoted payload vs cached RAM `messageStore` entry (`hasExplicitViewOnceWrapperOrFlag`, `url`, `directPath`, and `hasValidMediaKey`) so `.rvo` recovers full media metadata when WhatsApp strips fields from `contextInfo.quotedMessage`.

### `isExpectedUnavailableViewOnceError(error: unknown): boolean`
Identifies expected WhatsApp server-side ViewOnce media absence, privacy-block (`view_once_unavailable_fanout` / empty `mediaKey` / `"is not a media message"`), re-upload refusal, or CDN expiry (`404`/`410`) errors so commands log warnings instead of triggering Crashlytics errors.

### `revealViewOnceMedia(options: RevealViewOnceOptions): Promise<boolean>`
- Guards against non-media payloads, checks explicit ViewOnce flags/wrappers or `sourceKey.isViewOnce` when `strictViewOnceOnly: true`, verifies `url || directPath` and `hasValidMediaKey(mediaKey)`, and synthesizes `url` via `getUrlFromDirectPath()` when only `directPath` is present.
- Maps `ptvMessage` downloads onto `"videoMessage"` in `fakeWAMsg` so Baileys `downloadMediaMessage()` + `updateMediaMessage` reupload fallback succeed cleanly, then forwards unlocked `image`, `video` (preserving `ptv`), `audio`, or `document` payloads to `chatJid`.
