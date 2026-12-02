---
tags: [memory, backend, command, bluearchive, sticker, expressions]
aliases: [hoshinoemote, hoshinoreact, hemote, emote]
updated: 2026-12-02
---

# 🌸 `hoshinoemote` Command

**Source Code**: [Hoshino-Backend/src/commands/bluearchive/hoshinoemote.ts](../../../../Hoshino-Backend/src/commands/bluearchive/hoshinoemote.ts)

> [!NOTE]
> Sends curated Takanashi Hoshino facial expression reaction stickers (`512x512` WebP EXIF with creator attribution) via [[Hoshino-Backend/utils/expressions|expressions.ts]].

---

## 📋 Command Metadata
- **Triggers**: `hoshinoemote`, `hoshinoreact`, `hemote`, `emote`
- **Category**: `bluearchive`
- **Access**: All users (`textOnly: true`, `executionTimeout: 30000`)
- **Subcommands**: `<mood>` (supports Indonesian/English aliases), `list`, or omit for random expression.
