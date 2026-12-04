---
tags: [memory, backend, baileys, utils, album]
aliases: [AlbumHelper, albumHelper.ts, sendMediaAlbum, sendMediaAlbumFromUrls]
updated: 2026-12-04
---

# 🖼️ Baileys Album Helper (`albumHelper.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts)

> [!NOTE]
> Reusable WhatsApp native media album dispatcher for bundling multiple images/videos into a single swipeable WhatsApp carousel, shared across `.album` and multi-media downloaders (`.facebook`, `.twitter`, `.tiktok`).

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/logger|logger]], [[Hoshino-Backend/utils/media|media]] (`sniffMediaBuffer`, `transcodeForWhatsapp`), [[Hoshino-Backend/utils/networkGuard|networkGuard]] (`assertSafeExternalUrl`, `fetchBoundedBuffer`)
- **External**: `baileys` (`AnyMediaMessageContent`, `WAMessage`, `WASocket`)
- **Consumers**: [[Hoshino-Backend/commands/utility/album|album.ts]], [[Hoshino-Backend/commands/downloaders/facebook|facebook.ts]], [[Hoshino-Backend/commands/downloaders/twitter|twitter.ts]], [[Hoshino-Backend/commands/downloaders/tiktok|tiktok.ts]], [[Hoshino-Backend/utils/instagram|instagram.ts]]

---

## 📦 Interfaces
- **`MediaAlbumItem`**: `{ kind: "image" | "video"; buffer: Buffer; caption?: string; mimetype?: string }`
- **`AlbumSourceUrl`**: `{ kind: "image" | "video"; url: string; mimetype?: string }`
- **`SendMediaAlbumOptions`**: `{ quoted?: WAMessage; headerCaption?: string; maxItems?: number }`

---

## 🔧 Functions

### `sendMediaAlbum(sock, jid, items, options?): Promise<number>`
- If `items.length === 1`, sends a normal standalone `image`/`video` message with `headerCaption ?? item.caption`.
- For `>= 2` items, dispatches `{ album: { expectedImageCount, expectedVideoCount } }`, obtains `parentMsg.key`, and sends each child media item linked via `albumParentKey`.
- If native album relay throws, logs a warning and falls back cleanly to sequential individual media messages (`Media i/N`).

### `sendMediaAlbumFromUrls(sock, jid, sources, options?): Promise<number>`
- Clamps batch length to `1..10`, validates external `http(s)` destinations against SSRF ranges (`assertSafeExternalUrl`), fetches bounded buffers (`fetchBoundedBuffer`, 30 MB max / `AbortSignal.timeout(20_000)`), inspects magic bytes and headers via `sniffMediaBuffer()` (skipping invalid HTML/non-media responses), transcodes video slides via `transcodeForWhatsapp()` with `"video/mp4"` mimetype, and delegates downloaded buffers to `sendMediaAlbum()`.
