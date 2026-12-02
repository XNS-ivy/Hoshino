---
tags: [memory, moc, backend, commands, downloaders]
aliases: [Downloader Commands MOC]
updated: 2026-12-01
---

# 📥 Media Downloader Commands MOC (`commands/downloaders/`)

> [!NOTE]
> Map of Content for cookie-free social media downloaders under `Hoshino-Backend/src/commands/downloaders/`. `CommandLoader` assigns a 60s default timeout to all `downloaders` commands.
> Source directory: [Hoshino-Backend/src/commands/downloaders](../../../../Hoshino-Backend/src/commands/downloaders)

## 📑 Command Modules
- [[Hoshino-Backend/commands/downloaders/facebook|facebook (`facebook.ts`)]] — Triggers: `facebook`, `fb`, `fbdl`, `fbdown`
- [[Hoshino-Backend/commands/downloaders/instagram|instagram (`instagram.ts`)]] — Triggers: `instagram`, `ig`, `igdl`, `reels`, `threads` (`executionTimeout: 90000`)
- [[Hoshino-Backend/commands/downloaders/pinterest|pinterest (`pinterest.ts`)]] — Triggers: `pinterest`, `pin`, `pindl`
- [[Hoshino-Backend/commands/downloaders/spotify|spotify (`spotify.ts`)]] — Triggers: `spotify`, `sp`, `spdl`
- [[Hoshino-Backend/commands/downloaders/tiktok|tiktok (`tiktok.ts`)]] — Triggers: `tiktok`, `tt`, `ttdl`, `ttmp3`, `ttaudio`, `ttvideo`
- [[Hoshino-Backend/commands/downloaders/twitter|twitter (`twitter.ts`)]] — Triggers: `twitter`, `tw`, `twdl`, `x`, `xdl`
- [[Hoshino-Backend/commands/downloaders/youtube|youtube (`youtube.ts`)]] — Triggers: `youtube`, `yt`, `ytdl`, `ytmp4`, `ytmp3`, `play`

## 🧭 Navigation
- **Parent MOC**: [[Hoshino-Backend/commands/README|Commands MOC]]
- **Registry**: [[Hoshino-Backend/commands/commands|Master Commands Registry]]
