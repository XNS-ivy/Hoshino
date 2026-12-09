---
tags: [memory, backend, commands, moc]
aliases: [Backend Commands MOC, Command Categories]
updated: 2026-12-09
---

# ⚡ Hoshino-Backend Commands (`src/commands/`)

> **Source Directory**: [Hoshino-Backend/src/commands](../../../Hoshino-Backend/src/commands/)
> **Parent Index**: [[Hoshino-Backend/README|Backend Root MOC]] · **Registry**: [[Hoshino-Backend/commands/commands|Full Command Reference]]

> [!NOTE]
> Map of Content covering all **93 commands** organized into **6 category folders** under `Hoshino-Backend/src/commands/`. Dynamically discovered at runtime by [[Hoshino-Backend/services/commandLoader|CommandLoader]] implementing [[Hoshino-Backend/types/command|ICommand]].

---

## 📁 Category Folders (93 Commands Total)

| Category Folder | Count | Scope | Category MOC | Source Directory |
| :--- | :--- | :--- | :--- | :--- |
| `bluearchive/` | 15 | Gacha, PvP Duel, Raid, Bounty, Squad, Upgrade, MomoTalk, Hoshino AI & Expression Stickers | [[Hoshino-Backend/commands/bluearchive/README|Blue Archive MOC]] | [bluearchive](../../../Hoshino-Backend/src/commands/bluearchive/) |
| `group/` | 32 | Participant/admin moderation, Group Notes/FAQ, custom templates, open/close/invite/ephemeral, join approval, hidetag/tagall, Anti-Link/Anti-Toxic moderation, cooldown, auto-delete | [[Hoshino-Backend/commands/group/README|Group MOC]] | [group](../../../Hoshino-Backend/src/commands/group/) |
| `utility/` | 30 | Multimodal AI (`ai`), `afk`, `album`, `bio`, `brat`, `btntest`, `cekwa`, `channelinfo`, `event`, `eventresult`, `getpp`, `help`, `math`, `ping`, `pinmsg`, `poll`, `pollresult`, `qc`, `qrcode`, `remind`, `soundsticker`, `sticker`, `swm`, `toaudio`, `toimg`, `toptv`, `tovideo`, `tovn`, `unpinmsg`, `whatanime` | [[Hoshino-Backend/commands/utility/README|Utility MOC]] | [utility](../../../Hoshino-Backend/src/commands/utility/) |
| `downloaders/` | 7 | Media downloaders (`facebook`, `instagram`, `pinterest`, `spotify`, `tiktok`, `twitter`, `youtube`) | [[Hoshino-Backend/commands/downloaders/README|Downloaders MOC]] | [downloaders](../../../Hoshino-Backend/src/commands/downloaders/) |
| `owner/` | 7 | Global owner access, UI button/panel toggles, broadcast & WhatsApp account controls (`blacklist`, `botprofile`, `broadcast`, `buttonmode`, `privacy`, `story`, `whitelist`) | [[Hoshino-Backend/commands/owner/README|Owner MOC]] | [owner](../../../Hoshino-Backend/src/commands/owner/) |
| `waifuImages/` | 2 | Anime artwork fetchers (`sfw`, `nsfw`) | [[Hoshino-Backend/commands/waifuImages/README|WaifuImages MOC]] | [waifuImages](../../../Hoshino-Backend/src/commands/waifuImages/) |

---

## 🔗 Architecture Links

- **Loader & Dispatch Pipeline**: [[Hoshino-Backend/services/commandLoader|CommandLoader]]
- **Execution Context (`CommandContext` & `ICommand`)**: [[Hoshino-Backend/types/command|Command Types]] & [[Hoshino-Backend/services/contextBuilder|ContextBuilder]]
- **Per-Command State & Settings**: [[Hoshino-Backend/repositories/command.repository|Command Repository]]
- **Legacy Complete Table Hub**: [[Hoshino-Backend/commands/commands|Commands Master Overview]]
