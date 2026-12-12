---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts`

**Source**: [albumHelper.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 312
- **Symbols**: 8

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `MediaAlbumItem` | `interface` | [L10-L15](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L10-L15) | `export interface MediaAlbumItem {` |
| `AlbumSourceUrl` | `interface` | [L17-L22](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L17-L22) | `export interface AlbumSourceUrl {` |
| `SendMediaAlbumOptions` | `interface` | [L24-L28](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L24-L28) | `export interface SendMediaAlbumOptions {` |
| `toSingleMediaContent` | `function` | [L36-L64](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L36-L64) | `function toSingleMediaContent(` |
| `fetchSlideBufferWithRetry` | `function` | [L66-L100](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L66-L100) | `async function fetchSlideBufferWithRetry(` |
| `sendMediaAlbum` | `function` | [L106-L110](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L106-L110) | Sends a batch of photos/videos as a native WhatsApp media album carousel, falling back cleanly to sequential unsent messages when single-item or if album association fails. |
| `PreparedSlideRaw` | `interface` | [L194-L199](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L194-L199) | `interface PreparedSlideRaw {` |
| `sendMediaAlbumFromUrls` | `function` | [L205-L209](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L205-L209) | Downloads media URLs concurrently, normalizes images/videos safely (bounding concurrent ffmpeg jobs), and dispatches them as a native WhatsApp album. |
