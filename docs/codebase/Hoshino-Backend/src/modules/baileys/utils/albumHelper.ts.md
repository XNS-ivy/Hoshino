---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-25
---

# `Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts`

**Source**: [albumHelper.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 331
- **Symbols**: 8

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `MediaAlbumItem` | `interface` | [L11-L17](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L11-L17) | `export interface MediaAlbumItem {` |
| `AlbumSourceUrl` | `interface` | [L19-L24](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L19-L24) | `export interface AlbumSourceUrl {` |
| `SendMediaAlbumOptions` | `interface` | [L26-L30](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L26-L30) | `export interface SendMediaAlbumOptions {` |
| `toSingleMediaContent` | `function` | [L38-L67](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L38-L67) | `function toSingleMediaContent(` |
| `fetchSlideBufferWithRetry` | `function` | [L69-L103](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L69-L103) | `async function fetchSlideBufferWithRetry(` |
| `sendMediaAlbum` | `function` | [L109-L113](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L109-L113) | Sends a batch of photos/videos as a native WhatsApp media album carousel, falling back cleanly to sequential unsent messages when single-item or if album association fails. |
| `PreparedSlideRaw` | `interface` | [L197-L203](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L197-L203) | `interface PreparedSlideRaw {` |
| `sendMediaAlbumFromUrls` | `function` | [L209-L213](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L209-L213) | Downloads media URLs concurrently, normalizes images/videos safely (bounding concurrent ffmpeg jobs), and dispatches them as a native WhatsApp album. |
