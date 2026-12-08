---
tags: [memory, backend, baileys, utils, viewonce]
aliases: [ViewOnceHelper, viewOnceHelper.ts, unwrapViewOnceContainer, revealViewOnceMedia]
updated: 2026-12-08
---

# 🔓 Baileys ViewOnce Helper (`viewOnceHelper.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts)

> [!NOTE]
> Shared ViewOnce unwrapping, media stream download, and forwarding utility consumed cleanly by both the manual [[Hoshino-Backend/commands/utility/viewonce|viewonce command]] (`strictViewOnceOnly: false`) and passive group [[Hoshino-Backend/modules/baileys/utils/groupModeration|Anti-ViewOnce moderation]] (`strictViewOnceOnly: true`).

---

## 🔗 Dependencies
- **External**: `baileys` (`downloadMediaMessage`, `proto`, `WAMessage`, `WASocket`)
- **Consumers**: [[Hoshino-Backend/commands/utility/viewonce|viewonce.ts]], [[Hoshino-Backend/modules/baileys/utils/groupModeration|groupModeration.ts]]

---

## 📦 Interfaces
- **`UnwrappedViewOnceMedia`**: `{ hasExplicitViewOnceWrapperOrFlag: boolean; innerMessage: Record<string, unknown>; imageMsg?: Record<string, unknown>; videoMsg?: Record<string, unknown>; audioMsg?: Record<string, unknown> }`
- **`RevealViewOnceOptions`**: `{ sock, chatJid, sourceKey, rawMessageObj, quotedMsg?, quotedCaption?, strictViewOnceOnly, headerPrefix?, fallbackCaption?, mentions? }`

---

## 🔧 Functions

### `unwrapViewOnceContainer(rawMessageObj): UnwrappedViewOnceMedia | null`
Unwraps outer `ephemeralMessage` first, then `viewOnceMessage`, `viewOnceMessageV2`, and `viewOnceMessageV2Extension`, returning extracted `imageMessage`, `videoMessage`, and `audioMessage` objects plus `hasExplicitViewOnceWrapperOrFlag`.

### `isExpectedUnavailableViewOnceError(error: unknown): boolean`
Identifies expected WhatsApp server-side ViewOnce media absence/expiry errors (missing `url`/`directPath`, `"Media locator missing"`, expired CDN stream, HTTP `404`/`410`) so commands log warnings instead of triggering Crashlytics errors.

### `revealViewOnceMedia(options: RevealViewOnceOptions): Promise<boolean>`
- Guards against non-media payloads, verifies an explicit media locator (`url || directPath`) is present, and rejects ordinary non-ViewOnce media when `strictViewOnceOnly: true`.
- Reconstructs a synthetic `WAMessage` around the unwrapped `innerMessage`, downloads bytes via `downloadMediaMessage()` wrapped in `withTimeout(25_000)` (with `sock.updateMediaMessage` reupload fallback), and re-sends unlocked `image`, `video`, or `audio` (`ptt` preserved) cleanly to `chatJid`.
