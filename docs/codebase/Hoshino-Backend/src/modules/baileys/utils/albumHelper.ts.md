---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts`

**Source**: [albumHelper.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 223
- **Symbols**: 6

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `MediaAlbumItem` | `interface` | [L6-L11](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L6-L11) | `export interface MediaAlbumItem {` |
| `AlbumSourceUrl` | `interface` | [L13-L17](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L13-L17) | `export interface AlbumSourceUrl {` |
| `SendMediaAlbumOptions` | `interface` | [L19-L23](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L19-L23) | `export interface SendMediaAlbumOptions {` |
| `toSingleMediaContent` | `function` | [L25-L45](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L25-L45) | `function toSingleMediaContent(` |
| `sendMediaAlbum` | `function` | [L51-L55](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L51-L55) | Sends a batch of photos/videos as a native WhatsApp media album carousel, falling back cleanly to sequential messages when single-item or if album association fails. |
| `sendMediaAlbumFromUrls` | `function` | [L135-L139](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/albumHelper.ts#L135-L139) | Downloads media URLs concurrently and dispatches them as a native WhatsApp album. |
