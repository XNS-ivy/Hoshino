---
tags: [memory, backend, modules, baileys, album]
aliases: [AlbumHelper, sendMediaAlbum, sendMediaAlbumFromUrls]
updated: 2026-12-11
---

# 🖼️ WhatsApp Native Album Helper (`albumHelper.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts)

> [!NOTE]
> Downloads, sniffs, normalizes, and dispatches batches of images and videos as native WhatsApp `MEDIA_ALBUM` carousels (up to 10 slides) using Baileys `7.2.0` message associations, with sequential deduplicated fallback.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/logger|logger]], [[Hoshino-Backend/utils/media|media.ts]], [[Hoshino-Backend/utils/networkGuard|networkGuard.ts]]
- **External**: `baileys` (`WASocket`, `WAMessage`, `AnyMediaMessageContent`)
- **Consumers**: [[Hoshino-Backend/utils/instagram|instagram.ts]], [[Hoshino-Backend/commands/downloaders/facebook|facebook command]], [[Hoshino-Backend/commands/downloaders/twitter|twitter command]], [[Hoshino-Backend/commands/downloaders/pinterest|pinterest command]]

---

## 📦 Exports & Interfaces
- `MediaAlbumItem`: `{ kind: "image" | "video"; buffer: Buffer; caption?: string; mimetype?: string; gifPlayback?: boolean }`
- `AlbumSourceUrl`: `{ kind: "image" | "video" | "gif"; url: string; mimetype?: string; headers?: Record<string, string> }`
- `SendMediaAlbumOptions`: `{ quoted?: WAMessage; headerCaption?: string; maxItems?: number }`

---

## 🔧 Functions

### `sendMediaAlbum(sock: WASocket, jid: string, items: MediaAlbumItem[], options?: SendMediaAlbumOptions): Promise<number>`
- Sends a single standalone media item when `items.length === 1`.
- For multi-item batches, sends `{ album: { expectedImageCount, expectedVideoCount } }`, obtains `parentMsg.key`, and links child media slides using `association: { type: "MEDIA_ALBUM", parent: albumParentKey }`.
- Tracks `sentIndices` during native dispatch: if relay fails mid-album, falls back to sequential standalone messages ONLY for unsent indices, isolating per-slide send errors so one bad slide does not abort the rest of the album.

### `sendMediaAlbumFromUrls(sock: WASocket, jid: string, sources: AlbumSourceUrl[], options?: SendMediaAlbumOptions): Promise<number>`
Caps at `<= 10` slides, validates each URL via `assertSafeExternalUrl()`, downloads buffers concurrently with bounded retry (`fetchSlideBufferWithRetry`), sniffs binary magic bytes (`sniffMediaBuffer()`), skips non-media HTML pages, normalizes static images via `normalizeImageForWhatsapp()` (`image/jpeg`), transcodes videos & animated GIFs (`kind: "gif"` or multi-frame `image/gif`) sequentially via `transcodeForWhatsapp()` (preserving `gifPlayback: true` without concurrent `ffmpeg` saturation), and dispatches via `sendMediaAlbum()`.
