---
tags: [memory, backend, baileys, utils, index]
aliases: [Baileys Utils Overview]
updated: 2026-12-01
---

# 🛠️ Baileys Internal Helpers Overview (`utils/`)

> [!NOTE]
> Summary hub bridging the individual per-file Baileys helper notes under [[Hoshino-Backend/modules/baileys/utils/README|Baileys Utils MOC]].
> Source directory: [Hoshino-Backend/src/modules/baileys/utils](../../../../Hoshino-Backend/src/modules/baileys/utils)

## 📑 Dedicated Utility Notes
- [[Hoshino-Backend/modules/baileys/utils/groupHelper|groupHelper.ts]] — `getOrFetchGroupMetadata()`, `resolveGroupSubject()`, `refreshGroupCache()`.
- [[Hoshino-Backend/modules/baileys/utils/messageParser|messageParser.ts]] — `parseIncomingMessage()`, `extractQuotedContext()`, `parseOutgoingContent()`.
- [[Hoshino-Backend/modules/baileys/utils/waVersion|waVersion.ts]] — `resolveWaWebVersion()`, `persistVerifiedWaVersion()`, `invalidateWaVersionCache()`.
