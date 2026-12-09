---
tags: [memory, moc, backend, commands, owner]
aliases: [Owner Commands MOC]
updated: 2026-12-09
---

# 👑 Owner Commands MOC (`commands/owner/`)

> [!NOTE]
> Map of Content for bot master/owner moderation commands restricted via `access: "owner"`.
> Source directory: [Hoshino-Backend/src/commands/owner](../../../../Hoshino-Backend/src/commands/owner)

## 📑 Command Modules
- [[Hoshino-Backend/commands/owner/blacklist|blacklist (`blacklist.ts`)]] — Triggers: `blacklist`, `blockuser`
- [[Hoshino-Backend/commands/owner/botprofile|botprofile (`botprofile.ts`)]] — Triggers: `botprofile`, `setbotprofile`
- [[Hoshino-Backend/commands/owner/broadcast|broadcast (`broadcast.ts`)]] — Triggers: `broadcast`, `bc`, `bcgc`, `bcall` (`executionTimeout: 300000`)
- [[Hoshino-Backend/commands/owner/buttonmode|buttonmode (`buttonmode.ts`)]] — Triggers: `buttonmode`, `btnmode`, `uimode` (`textOnly: true`)
- [[Hoshino-Backend/commands/owner/privacy|privacy (`privacy.ts`)]] — Triggers: `privacy`, `privasi`, `waprivacy`
- [[Hoshino-Backend/commands/owner/story|story (`story.ts`)]] — Triggers: `story`, `poststatus`, `wastatus` (`allowedMediaTypes: ["text", "image", "video", "audio"]`, `executionTimeout: 60000`)
- [[Hoshino-Backend/commands/owner/whitelist|whitelist (`whitelist.ts`)]] — Triggers: `whitelist`, `unblockuser`

## 🧭 Navigation
- **Parent MOC**: [[Hoshino-Backend/commands/README|Commands MOC]]
- **Registry**: [[Hoshino-Backend/commands/commands|Master Commands Registry]]
