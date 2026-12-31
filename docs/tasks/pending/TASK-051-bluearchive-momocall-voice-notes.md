---
id: TASK-051
status: pending
tags: [task, pending, backend, bluearchive, momotalk, audio]
aliases: [TASK-051, Momocall, Blue Archive MomoTalk Voice Notes]
created: 2026-12-25
updated: 2026-12-25
---

# ⏳ `TASK-051`: Blue Archive *Momocall* (MomoTalk Voice Notes) Integration

> **Status**: ⏳ Pending
> **Stage Hub**: [[tasks/pending/README|Pending Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

---

## 🎯 Objective & Scope

Track and plan integration of **Blue Archive's "Momocall" (モモコール)** feature (released on **JP server on 2026-12-23**) into Hoshino's Blue Archive MomoTalk experience:
- Send authentic student **voice messages** as native WhatsApp **PTT Voice Notes (`ptt: true`, Ogg/Opus)**.
- Support daily random Momocall from owned students + Bond Rank unlock progression matching Hoshino's Sensei/Gacha student roster.
- Grant small in-bot Credit rewards when listened/claimed (optional, aligned with game behavior).

### Initial JP Launch Roster (21 Students)
- **Abydos:** Hoshino, Shiroko, Nonomi, Serika, Ayane
- **Gehenna:** Hina, Iori, Aru, Kayoko, Mutsuki, Haruka, Junko
- **Millennium:** Akane, Asuna, Karin, Neru, Yuuka
- **Trinity:** Tsurugi, Hifumi, Hasumi, Suzumi

---

## 🧩 Related Modules

- [[Hoshino-Backend/commands/bluearchive/momotalk|momotalk Command]] — [momotalk.ts](../../../Hoshino-Backend/src/commands/bluearchive/momotalk.ts)
- [[Hoshino-Backend/utils/momotalkScraper|MomoTalk Scraper]] — [momotalkScraper.ts](../../../Hoshino-Backend/src/utils/momotalkScraper.ts)
- [[Hoshino-Backend/repositories/momo.repository|Momo Repository]] — [momo.repository.ts](../../../Hoshino-Backend/src/repositories/momo.repository.ts)
- [[Hoshino-Backend/repositories/gacha.repository|Gacha Repository]] — [gacha.repository.ts](../../../Hoshino-Backend/src/repositories/gacha.repository.ts)
- [[Hoshino-Backend/utils/schaledb|SchaleDB Utils]] — [schaledb.ts](../../../Hoshino-Backend/src/utils/schaledb.ts)
- [[Hoshino-Backend/utils/media|Media / Ogg-Opus Helper]] — [media.ts](../../../Hoshino-Backend/src/utils/media.ts)

---

## 🧠 Architecture & Implementation Plan

- **Data Sources / APIs (Monitor Before Starting)**:
  - Check when **`bluearchive.wiki`** (`[Student Name]/audio`) or **`schaledb.com`** indexes extracted **Momocall** audio files and transcripts (JP/EN).
  - Cache downloaded audio locally under `data/schaledb/momocall/` (matching `data/schaledb/momotalk/` pattern) and transcode to WhatsApp Ogg/Opus voice note via existing audio pipeline (`media.ts`).
- **Database Schema Changes (Planned)**:
  - Optional claim/cooldown table or column for daily Momocall (`last_momocall_date`, claimed `momocall_id`s per Sensei/student) inside `momo.repository.ts`.
- **Module & Command Design**:
  - Keep **1 Command Purpose = 1 File**: evaluate adding a dedicated `src/commands/bluearchive/momocall.ts` (or sub-flow triggered from `.momotalk` menu buttons) that sends the card/transcript + native WhatsApp voice note (`ptt: true`).

---

## 🛡️ Edge Cases & Guardrails

- **Asset Availability**: Do not scrape missing/unreleased audio URLs; fall back gracefully to transcript-only card if audio is unavailable.
- **Audio Duration & Size**: Transcode to mono Ogg/Opus (`ptt: true`) with bounded timeouts (`runCommandWithTimeout`) and safe SSRF fetches (`networkGuard`).
- **Global Server Lag**: JP launched `2026-12-23`; Global server translation/assets typically trail by several months — consider shipping JP audio + optional translated subtitle card first.
