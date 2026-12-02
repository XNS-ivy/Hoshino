---
tags: [memory, moc, backend, repositories]
aliases: [Repositories MOC, Database Repositories MOC]
updated: 2026-12-02
---

# 🗄️ Hoshino Backend - Repositories MOC

> [!NOTE]
> Map of Content for PostgreSQL data-access singletons under `Hoshino-Backend/src/repositories/`.
> Jump to directory: [src/repositories](../../../Hoshino-Backend/src/repositories)

## 📑 Repository Modules
- [[Hoshino-Backend/repositories/agent.repository|Agent Repository (`agent.repository.ts`)]] — Agent status, configuration, anti-spam defaults, and full cascade purge.
- [[Hoshino-Backend/repositories/command.repository|Command & Security Repository (`command.repository.ts`)]] — Owners, Blacklist, Auto-Delete, Group Settings, Global & Group Command Toggles, and JID variant normalization.
- [[Hoshino-Backend/repositories/database.repository|Database Repository (`database.repository.ts`)]] — Storage introspection, message retention pruning, media bloat stripping, logs retention settings, and `VACUUM FULL`.
- [[Hoshino-Backend/repositories/gacha.repository|Gacha & Economy Repository (`gacha.repository.ts`)]] — Blue Archive settings, Sensei profiles, pulls, spark pity, Eleph recycling, student progression, squads, tickets, raids, and PvP duels.
- [[Hoshino-Backend/repositories/momo.repository|MomoTalk Repository (`momo.repository.ts`)]] — Sensei bond ranks, EXP leveling, Memorial Lobby unlocks, and 5-minute interactive dialogue sessions.
- [[Hoshino-Backend/repositories/message.repository|Message & Chat Repository (`message.repository.ts`)]] — Inbound/outbound message logging, chat threads, unread counts, and contact lists.
- [[Hoshino-Backend/repositories/interactive.repository|Interactive Message Repository (`interactive.repository.ts`)]] — Native Poll & Event payload storage (`BufferJSON` secrets) and vote/RSVP tallies.
- [[Hoshino-Backend/repositories/productivity.repository|Productivity Repository (`productivity.repository.ts`)]] — Persistent scheduled reminders (`agent_reminders`), cross-identity AFK mode (`agent_afk`), and per-group notes/FAQs (`agent_group_notes`).
- [[Hoshino-Backend/repositories/migration.repository|Migration Repository (`migration.repository.ts`)]] — Atomic cross-agent PostgreSQL data transfer (`copy`/`move`, `overwrite`/`merge`).

## 🧭 Navigation
- **Parent MOC**: [[Hoshino-Backend/README|Hoshino Backend MOC]]
- **Database Schema**: [[Hoshino-Backend/utils/db|PostgreSQL Pool & Schema (`db.ts`)]]
- **Legacy Bridge**: [[Hoshino-Backend/repositories/gacha_momo.repository|Gacha & MomoTalk Combined Overview]]
