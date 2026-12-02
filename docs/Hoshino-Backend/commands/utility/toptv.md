---
tags: [memory, backend, commands, utility, video, ptv]
aliases: [toptv command, ptv, videonote]
updated: 2026-12-02
---

# ⭕ `toptv` (`toptv.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/toptv.ts](../../../../Hoshino-Backend/src/commands/utility/toptv.ts)

> [!NOTE]
> Converts an attached/replied video, GIF, animated sticker, or Sound Sticker into a circular WhatsApp Video Note (`ptv: true` -> `ptvMessage`) center-cropped to `512x512` `yuv420p` MP4.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `toptv`, `ptv`, `videonote`
- **Category**: `utility`
- **Flags**: `allowedMediaTypes: ["video", "document", "text"]`, `executionTimeout: 60000`
- **Usage**: `toptv (send/reply video or animated sticker)`, `ptv (replying to video)`

## ⚙️ Execution Logic
1. Resolves source media via [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|resolveSourceMedia()]] (automatically converting animated/sound stickers first via `convertStickerWebpToMp4()`).
2. Center-crops and transcodes to square `512x512` Baseline MP4 (capped at `60s`) via [[Hoshino-Backend/utils/media|convertToVideoNote()]].
3. Dispatches `{ video: ptvMp4, ptv: true, mimetype: "video/mp4" }` with editable status feedback via `createProgressReporter()`.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]], [[Hoshino-Backend/modules/baileys/utils/progressMessage|progressMessage.ts]], [[Hoshino-Backend/utils/media|media.ts]], [[Hoshino-Backend/utils/logger|logger.ts]]
