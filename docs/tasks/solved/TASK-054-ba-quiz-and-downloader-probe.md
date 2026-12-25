---
id: TASK-054
status: solved
tags: [task, solved, backend, bluearchive, downloaders, test]
aliases: [TASK-054, BA Quiz & Reddit/Bilibili Probe]
created: 2026-12-25
updated: 2026-12-25
---

# ✅ `TASK-054`: Blue Archive Quiz (`3x/day`, `60` Pyroxenes) & Reddit/Bilibili Live Probe

> **Status**: ✅ Solved
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

---

## 🎯 Objective & Scope

1. **Blue Archive Quiz (`.quiz` / `.tebakstudent` / `.baquiz`)**:
   - Persistent PostgreSQL table `public.sensei_quiz_daily` (`agent_id`, `user_jid`, `day_key`, `plays_used`) in [db.ts](../../../Hoshino-Backend/src/utils/db.ts).
   - Repository [quiz.repository.ts](../../../Hoshino-Backend/src/repositories/quiz.repository.ts): atomic `consumeDailyPlay()` enforcing **`3x/day`** per Sensei with `06:00 WIB` reset (`getWibQuizDayKey()`).
   - Command [quiz.ts](../../../Hoshino-Backend/src/commands/bluearchive/quiz.ts): rewards **`60` Pyroxenes** per correct answer via `gachaRepository.addPyroxenes()`, displays SchaleDB clues + portrait image (graceful text fallback), and supports `90s` answer window.
   - Unit tests: [baQuiz.test.ts](../../../Hoshino-Backend/tests/baQuiz.test.ts).
2. **Reddit & Bilibili Live Downloader Probe (No Commands Created)**:
   - **Bilibili (`https://www.bilibili.com/video/BV1GJ411x7h7/`)**: `yt-dlp` failed (`DownloaderError`); `api.bilibili.com/x/web-interface/view` returned HTTP **`412`** (WAF/anti-bot without cookies).
   - **Reddit (`https://www.reddit.com/r/gifs/comments/180j7p8/`)**: `yt-dlp` failed (`DownloaderError`); `reddit.com/*.json` & `api.reddit.com` returned HTTP **`403`**; `old.reddit.com/*.json` & `rxddit.com` returned HTML login/shell pages without usable media JSON.
   - Temporary probe script in `Hoshino-Backend/scratch/` deleted after verification.

---

## ✅ Verification

- `bun run typecheck`: passed (`0` errors)
- `bunx biome lint .`: passed (`207` files, `0` errors)
- `bun test ./tests/baQuiz.test.ts`: **`4 pass, 0 fail`** (`11` assertions)
