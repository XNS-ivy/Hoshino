---
tags: [memory, backend, commands, moc]
aliases: [Backend Commands MOC, Command Categories]
updated: 2026-12-02
---

# ⚡ Hoshino-Backend Commands (`src/commands/`)

> **Source Directory**: [Hoshino-Backend/src/commands](../../../Hoshino-Backend/src/commands/)
> **Parent Index**: [[Hoshino-Backend/README|Backend Root MOC]] · **Registry**: [[Hoshino-Backend/commands/commands|Full Command Reference]]

> [!NOTE]
> Map of Content covering all **80 commands** organized into **6 category folders** under `Hoshino-Backend/src/commands/`. Dynamically discovered at runtime by [[Hoshino-Backend/services/commandLoader|CommandLoader]] implementing [[Hoshino-Backend/types/command|ICommand]].

---

## 📁 Category Folders (80 Commands Total)

| Category Folder | Count | Scope | Category MOC | Source Directory |
| :--- | :--- | :--- | :--- | :--- |
| `bluearchive/` | 14 | Gacha, PvP Duel, Raid, Bounty, Squad, Upgrade, MomoTalk & Hoshino AI | [[Hoshino-Backend/commands/bluearchive/README|Blue Archive MOC]] | [bluearchive](../../../Hoshino-Backend/src/commands/bluearchive/) |
| `group/` | 27 | Participant/admin moderation, open/close/invite/ephemeral, join approval, hidetag/tagall, Anti-Link/ViewOnce, cooldown, auto-delete | [[Hoshino-Backend/commands/group/README|Group MOC]] | [group](../../../Hoshino-Backend/src/commands/group/) |
| `utility/` | 26 | AI chat, `album`, `bio`, `cekwa`, `channelinfo`, `event`, `eventresult`, `getpp`, `help`, `math`, `ping`, `pinmsg`, `poll`, `pollresult`, `qrcode`, `soundsticker`, `sticker`, `swm`, `toaudio`, `toimg`, `toptv`, `tovideo`, `tovn`, `unpinmsg`, `viewonce`, `whatanime` | [[Hoshino-Backend/commands/utility/README|Utility MOC]] | [utility](../../../Hoshino-Backend/src/commands/utility/) |
| `downloaders/` | 6 | Media downloaders (`facebook`, `pinterest`, `spotify`, `tiktok`, `twitter`, `youtube`) | [[Hoshino-Backend/commands/downloaders/README|Downloaders MOC]] | [downloaders](../../../Hoshino-Backend/src/commands/downloaders/) |
| `owner/` | 5 | Global owner access & WhatsApp account controls (`blacklist`, `botprofile`, `privacy`, `story`, `whitelist`) | [[Hoshino-Backend/commands/owner/README|Owner MOC]] | [owner](../../../Hoshino-Backend/src/commands/owner/) |
| `waifuImages/` | 2 | Anime artwork fetchers (`sfw`, `nsfw`) | [[Hoshino-Backend/commands/waifuImages/README|WaifuImages MOC]] | [waifuImages](../../../Hoshino-Backend/src/commands/waifuImages/) |

---

## 🔗 Architecture Links

- **Loader & Dispatch Pipeline**: [[Hoshino-Backend/services/commandLoader|CommandLoader]]
- **Execution Context (`CommandContext` & `ICommand`)**: [[Hoshino-Backend/types/command|Command Types]] & [[Hoshino-Backend/services/contextBuilder|ContextBuilder]]
- **Per-Command State & Settings**: [[Hoshino-Backend/repositories/command.repository|Command Repository]]
- **Legacy Complete Table Hub**: [[Hoshino-Backend/commands/commands|Commands Master Overview]]
