---
id: TASK-055
status: pending
tags: [task, pending, backend, downloaders, reddit, bilibili, cookies]
aliases: [TASK-055, Reddit & Bilibili Downloaders]
created: 2026-12-25
updated: 2026-12-25
---

# ⏳ `TASK-055`: Reddit & Bilibili Media Downloaders (Blocked Pending Cookies / Working Extractor)

> **Status**: ⏳ Pending (Flagged for Later)
> **Stage Hub**: [[tasks/pending/README|Pending Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

---

## 🎯 Objective & Scope

Implement dedicated downloader commands for **Reddit** (`src/commands/downloaders/reddit.ts` + `src/utils/reddit.ts`) and **Bilibili** (`src/commands/downloaders/bilibili.ts` + `src/utils/bilibili.ts`) once reliable extraction (cookies or alternative API) is verified.

---

## 🔎 Prior Live Probe Results (`TASK-054`, `2026-12-25`)

- **Bilibili (`https://www.bilibili.com/video/BV1GJ411x7h7/`)**:
  - `yt-dlp`: failed with `DownloaderError`.
  - `api.bilibili.com/x/web-interface/view`: HTTP **`412`** (WAF/anti-bot block without cookies).
- **Reddit (`https://www.reddit.com/r/gifs/comments/180j7p8/`)**:
  - `yt-dlp`: failed with `DownloaderError`.
  - `reddit.com/*.json` & `api.reddit.com`: HTTP **`403`** (`text/html`).
  - `old.reddit.com/*.json` & `rxddit.com`: HTML login/shell pages without usable media metadata.

---

## 🧠 Architecture & Resume Checklist

1. Add `reddit-cookie.txt` and `bilibili-cookie.txt` support in [[Hoshino-Backend/utils/cookies|cookies.ts]] if using authenticated `yt-dlp` cookies.
2. Re-run live probe with cookies / updated `yt-dlp` extractor or official/proxy JSON endpoint.
3. Only implement `src/utils/reddit.ts`, `src/commands/downloaders/reddit.ts`, `src/utils/bilibili.ts`, and `src/commands/downloaders/bilibili.ts` once live output returns playable media URLs or downloaded files.
4. Add unit tests (`redditDownloader.test.ts` / `bilibiliDownloader.test.ts`) covering URL validation, normalization, and error handling.
