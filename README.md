<div align="center">

<img src="https://schaledb.com/images/student/portrait/10005.webp" alt="Takanashi Hoshino" height="280" />

# Hoshino

**Multi-Instance WhatsApp Bot Platform, Real-Time Web Console & Self-Hosted Android Container**

*Powered by Bun, ElysiaJS, Baileys 7.2, PostgreSQL / PGlite, React + Vite, and Kotlin + Jetpack Compose*

<p>
  <a href="https://github.com/XNS-ivy/Hoshino/actions/workflows/ci.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/XNS-ivy/Hoshino/ci.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=CI" alt="CI Status" />
  </a>
  <a href="https://github.com/XNS-ivy/Hoshino/actions/workflows/android-ci.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/XNS-ivy/Hoshino/android-ci.yml?branch=main&style=for-the-badge&logo=android&logoColor=white&label=Android%20CI" alt="Android CI Status" />
  </a>
  <a href="https://github.com/XNS-ivy/Hoshino/releases/latest">
    <img src="https://img.shields.io/github/v/release/XNS-ivy/Hoshino?style=for-the-badge&logo=github&color=f472b6&label=Release" alt="Latest Release" />
  </a>
  <a href="https://github.com/XNS-ivy/Hoshino/stargazers">
    <img src="https://img.shields.io/github/stars/XNS-ivy/Hoshino?style=for-the-badge&logo=github&color=f472b6" alt="GitHub Stars" />
  </a>
  <a href="https://github.com/XNS-ivy/Hoshino/network/members">
    <img src="https://img.shields.io/github/forks/XNS-ivy/Hoshino?style=for-the-badge&logo=git&color=38bdf8" alt="GitHub Forks" />
  </a>
  <a href="https://github.com/XNS-ivy/Hoshino/commits/main">
    <img src="https://img.shields.io/github/last-commit/XNS-ivy/Hoshino?style=for-the-badge&logo=github&color=818cf8" alt="Last Commit" />
  </a>
  <a href="./LICENSE">
    <img src="https://img.shields.io/github/license/XNS-ivy/Hoshino?style=for-the-badge&color=10b981" alt="MIT License" />
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/Bun-000000?style=for-the-badge&logo=bun&logoColor=fbf0df" alt="Bun" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/ElysiaJS-0f172a?style=for-the-badge" alt="ElysiaJS" />
  <img src="https://img.shields.io/badge/WhatsApp_Baileys-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp Baileys" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Android_Compose-3DDC84?style=for-the-badge&logo=android&logoColor=black" alt="Android Jetpack Compose" />
  <img src="https://img.shields.io/badge/llama.cpp-1f2937?style=for-the-badge" alt="llama.cpp Local LLM" />
</p>

<p>
  <img src="https://count.getloli.com/@XNS-ivy-Hoshino?name=XNS-ivy-Hoshino&theme=moebooru&padding=7&offset=0&align=top&scale=1&pixelated=1&darkmode=auto" alt="Repository Visitors" />
  <br />
  <sub>Repository Visitors</sub>
</p>

</div>

---

Hoshino lets you run multiple isolated WhatsApp agent sessions from a single backend (on Bun + PostgreSQL or self-hosted directly on Android via `nodejs-mobile` + `@electric-sql/pglite`), manage chats, interactive polls/events, and per-agent rules through a Sakura Sharp Parallelogram Web Console, run privacy-first **on-device `llama.cpp` Small LLM** unread chat summarization and local crash/log triage, monitor PostgreSQL storage alongside self-hosted Crashlytics & Analytics, and deploy a **93-command** modular suite featuring an integrated **Blue Archive RPG/Gacha ecosystem with student expressions**, **multimodal Google Gemini AI personas**, media downloaders, sticker/media converters, and group productivity & moderation tools.

---

## Key Features

### Multi-Instance WhatsApp Engine (`Hoshino-Backend`)
- **Isolated Multi-Tenant Sessions**: Run multiple concurrent WhatsApp accounts backed by PostgreSQL (`Bun.SQL`) or embedded Android WASM PostgreSQL (`@electric-sql/pglite`) auth state (`auth.credentials`, `auth.keys`) via Baileys (`7.2.3`).
- **Flexible Authentication & Stability**: Supports **QR Code** and **Pairing Code** onboarding, automatic reconnection, interactive nativeFlow menus with automatic legacy fallback (`buttonmode` + async NACK handling), and an automatic WhatsApp Web version resolver with PostgreSQL last-known-good fallback (`auth.runtime_metadata`).
- **Bidirectional LID & Phone Number Resolution**: Automatically resolves and syncs WhatsApp `@lid` and `@s.whatsapp.net` identities across bot owners, group admins, blacklists, lookups, and player profiles.
- **Dynamic Command Pipeline & Automations**: Auto-discovers **93** single-responsibility command modules across 6 categories (`15` Blue Archive, `7` Downloaders, `32` Group Management, `7` Owner, `30` Utility, `2` Waifu Images) with deduplication, sliding-window anti-spam cooldowns & auto-blacklist thresholds, global & group command matrices, passive **Anti-Link** / **Anti-Toxic** moderation, **Anti-Call** protection, **Auto-Read / Auto-React Status**, **AFK** auto-replies, and persistent background **Reminders** (`reminderScheduler`).
- **Security Hardening & Automated Maintenance**: SSRF protection and bounded external media fetches (`networkGuard`), dynamic platform cookies (`cookies.ts`), HTTP security headers (`nosniff`, `SAMEORIGIN`, `no-referrer`), configurable `CORS_ORIGINS` allowlist, sensitive log/telemetry redaction, and a 6-hour maintenance scheduler for retention pruning, media stripping, and log rotation.

### Real-Time Web Console (`Hoshino-Frontend`)
- **Sakura Pink Sharp Parallelogram UI**: Dual Dark & Light themes (`Shift+T` shortcut + custom VectorCraft Hoshino favicon/PWA icons) synchronized across WebUI and Android.
- **Multi-Agent Dashboard**: Create, reconnect, inspect, and delete WhatsApp agent instances with live status metrics and QR/Pairing onboarding.
- **Live Chat Console & Unread Summarizer**: Send and receive WhatsApp messages in real time over WebSockets (`/api/agents/:id/ws`) across **9 payload types** (`text`, `image`, `video` with GIF playback, `document`, auto-converted WebP `sticker`, `audio` / Ogg-Opus PTT voice notes with waveforms, `location`, `contact`, and native `poll`), supporting URL or local base64 media uploads (up to 25 MB), quoted replies, message actions (**React**, **Edit**, **Delete**, **Pin/Unpin**), thread actions (**Pin Chat**, **Archive**, **Mute**, **Mark Read/Unread**), and privacy-first **Local AI Unread Chat Summarizer** (`ChatUnreadSummaryCard`).
- **Per-Agent Configuration (8 Tabs)**: Manage General behavior (custom prefix, interactive button mode, welcome/goodbye templates with `{user}`/`{group}`/`{count}` placeholders, auto-read, typing indicator, anti-spam cooldowns, Anti-Call, Auto-Status, and Story publishing), Blue Archive economy rules, Sensei profiles & Eleph conversion, Owners, Blacklist, Auto-Delete targets, Global Command Toggles, and per-group moderation (`Anti-Link`, `Anti-Toxic`, custom prefix, cooldowns, and command matrices).
- **Database Monitor & Cross-Agent Migration**: Inspect PostgreSQL table sizing, configure retention policies, flush logs, trigger manual pruning or `VACUUM FULL`, and atomically migrate agent-scoped records between agents with pre-flight row previews.
- **Self-Hosted Crashlytics & Local AI Triage**: PostgreSQL-backed crash aggregation across `backend`, `frontend`, `http`, `socket`, and `command` platforms with SHA-256 fingerprint deduplication, semantic HTTP/API error categorization, sensitive token/JID redaction, logger breadcrumb ring buffers, 24-hour trends, issue triage (`open` / `resolved` / `ignored`), one-click **Local AI Crash Triage** (`CrashTriageCard`), and automatic React `CrashErrorBoundary` reporting.
- **Self-Hosted Hoshino Analytics (Firebase Analytics Alternative)**: Built-in PostgreSQL product & bot telemetry accessible via both the Navbar Modal and `/analytics`, featuring **Realtime (30m) DebugView**, **DAU/WAU/MAU & 7-day Cohort Retention**, **7×24 Activity Heatmap**, **Top Commands & P95 Latency Leaderboard**, **Anti-Spam Funnel**, **Blue Archive Economy Metrics**, **HTTP API Latency**, **CSV/JSON Export**, and a **Measurement Protocol API + SDK** with managed API keys for external apps.

### Self-Hosted Android Container, Slot A/B OTA & Local LLM (`android/`)
- **Isolated `:container` Process (`com.xnsivy.hoshino`)**: Native **Kotlin 2.1 + Jetpack Compose** Material 3 app running the compiled ESM backend (`libnode.so` `nodejs-mobile v18.20.4` + non-ICU shims + `node_bridge.cpp` stdout/stderr log piping + `@electric-sql/pglite` WASM persistence) inside app-private `filesDir/hoshino-container/` (`LOCAL_CONTAINER`), or connecting to a workstation/VPS (`REMOTE_HOST`) via `@JavascriptInterface` (`window.HoshinoAndroid`).
- **Layer-2 Slot A/B Atomic OTA Updater**: Fetches `hoshino-ota-bundle.tar.gz` + `manifest.json` from GitHub Releases with SHA-256 verification, Layer-1 `minNativeVersion` compatibility gating, atomic `slot_a`/`slot_b` pointer swaps, and automatic rollback if the 60s `/api/system/version` health watchdog times out (`OtaManager`).
- **Built-In On-Device Small LLM (`llama.cpp` JNI)**: Compiles `llama.cpp` natively into `libhoshino_llama_jni.so`, manages Qwen2.5 GGUF model downloads, auto-unloads after 5m idle / `onTrimMemory`, and serves an OpenAI-compatible loopback API on `127.0.0.1:8081` alongside deterministic offline log triage (`OfflineLogTriageAnalyzer`).
- **Consistent Signed Releases & Custom Branding**: Signed cleanly via persistent release keystore (`ANDROID_KEYSTORE_*` secrets) for seamless in-place APK upgrades, featuring VectorCraft-crafted Hoshino Android adaptive icons and monochrome halo notification emblem (`designs/hoshino-app-icon.vectorcraft`).

### Bot Capabilities
- **Blue Archive Ecosystem & Kivotos Expressions**: Official-rate Gacha simulator, Spark & Eleph exchange, Student upgrades (Level 1–90, Skills, Gear T1–T9, Mystic/UE) grounded in local **SchaleDB** data, 4 Striker + 2 Special Squads, playable Total Assault Raids & Weekly Bounties, Sensei PvP Duel betting, interactive MomoTalk bonding with **Kivotos student expression avatars & reaction sprites**, and curated `.hoshinoemote` stickers with artist attribution.
- **Multimodal Agentic AI (Google Gemini)**: General AI assistant (`.ai`) plus an interactive **Takanashi Hoshino** persona (`.hoshino`) supporting **text, images, voice notes/audio, stickers, short videos, and PDF/text documents**. `.hoshino` is grounded in SchaleDB, performs role-aware command dispatch, and accompanies replies with mood-matched expression stickers.
- **Media Downloaders & Sticker/Conversion Studio**: Download media from YouTube, TikTok, **Instagram & Threads** (Posts, Reels, Carousels), X (Twitter), Facebook, Spotify, and Pinterest; generate Quote Chat Bubbles (`.qc`, including `--hoshino` / `--mood=<mood>` avatars), `.brat` stickers, and native **WhatsApp Sound Stickers (`field 134`)** (`.soundsticker`); convert across stickers (`<= 950 KB` WebP with `-fps_mode vfr`), PNG, MP4/GIF, MP3, Ogg/Opus Voice Notes (`.tovn`), and circular PTV video notes (`.toptv`); create native **Polls**, **Events**, **Pinned Messages**, and **Media Albums**; look up WhatsApp bio/registration/channels; manage persistent **Reminders**, **AFK**, and **Group Notes**; and send rate-limited owner broadcasts.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Runtime & Tooling** | [Bun](https://bun.sh), TypeScript, `esbuild`, PM2, `bun test` |
| **Backend** | [ElysiaJS](https://elysiajs.com) (`@elysiajs/cors`, `@elysiajs/node`), [Baileys 7.2](https://github.com/WhiskeySockets/Baileys), Bun Native PostgreSQL (`SQL`), `@electric-sql/pglite`, Pino, NodeCache |
| **Frontend** | React 19, Vite 8, React Router 7, Lucide React, `qrcode.react` |
| **Android (Container & AI)** | Kotlin 2.1, Jetpack Compose (`Material 3`), `nodejs-mobile v18.20.4` (`libnode.so`), `llama.cpp` NDK JNI, Slot A/B OTA |
| **AI & Media** | Google Gemini REST API, Qwen2.5 GGUF (On-Device `127.0.0.1:8081`), SchaleDB, Kivotos Expressions Archive, FFmpeg, Sharp, `@resvg/resvg-wasm`, Jimp, `node-webpmux`, `youtube-dl-exec`, `btch-downloader`, `nekosapi`, `mathjs` |
| **Design & CI/CD** | FigCraft (`webui.figcraft`, `android.figcraft`), VectorCraft (`hoshino-*.vectorcraft`), Biome, Oxlint, GitHub Actions |

---

## Project Structure

```text
Hoshino/
├── .github/workflows/          # CI, Android NDK/JNI CI, Layer-2 OTA & Signed APK Release, VPS CD deploy, private sync
├── Hoshino-Backend/            # Bun + ElysiaJS API server, Baileys multi-instance engine & Android OTA builder
│   ├── scripts/                # build-android-bundle.ts (Bun + esbuild node18 ESM + PGlite/Frontend tar.gz packager)
│   ├── src/
│   │   ├── index.ts            # Server bootstrap, security headers, CORS, telemetry hooks, agent autostart
│   │   ├── commands/           # 93 single-responsibility command modules across 6 categories
│   │   ├── modules/baileys/    # Multi-tenant SocketManager, PostgreSQL auth, handlers, helpers & automations
│   │   ├── repositories/       # PostgreSQL persistence (agents, commands, messages, interactive, productivity, gacha, momo, database, migration)
│   │   ├── routes/             # 7 REST & WS routes (agents, messages, database, cookies, crashlytics, analytics, system)
│   │   ├── services/           # CommandLoader, ContextBuilder, WSManager, DatabaseMaintenance, ReminderScheduler, Crashlytics, Analytics
│   │   └── utils/              # DbAdapter (Bun.SQL/PGlite), androidShim, AI/LocalLLM, SchaleDB, expressions, networkGuard & media helpers
│   ├── tests/                  # 17 Bun unit test suites covering auth, AI/media, PGlite/Android shims, Sound Stickers & Web Console
│   ├── docs/                   # Legacy backend architecture & flow specifications
│   ├── ecosystem.config.cjs    # PM2 config running both backend (:3040) and frontend (:3041)
│   └── .env.example            # Backend environment variable template
├── Hoshino-Frontend/           # React + Vite web management console (Sakura Sharp Parallelogram Dark/Light UI)
│   ├── public/                 # VectorCraft Hoshino favicon/PWA icons & Hoshino landing portrait
│   ├── src/
│   │   ├── pages/              # LandingPage, AgentListPage, AgentDetailPage, AnalyticsPage, NotFoundPage
│   │   ├── components/         # Analytics dashboard, Live Chat console (+ Unread Summary), Modals (+ AI Triage), 8 Settings tabs
│   │   └── services/           # Typed API client, batched analytics tracker & frontend crash reporter
│   └── vite.config.ts          # Dev server (:3041) with /api + WebSocket proxy to :3040
├── android/                    # Kotlin + Jetpack Compose self-hosted Android container, Slot A/B OTA & llama.cpp JNI
├── designs/                    # FigCraft mockups (webui.figcraft, android.figcraft) & VectorCraft icon sources
├── docs/                       # 1:1 mirrored Obsidian internal memory, codebase index, architecture specs & task tracker
└── deprecated/                 # Archived v1 backend implementation
```

---

## Getting Started

### Prerequisites

- **[Bun](https://bun.sh)** (latest version recommended)
- **[PostgreSQL](https://www.postgresql.org/)** (running instance with a database created for Hoshino; all schemas and tables initialize automatically on startup)
- **[FFmpeg](https://ffmpeg.org/)** installed in system `PATH` (required for animated stickers and video/audio media processing)
- **Google Gemini API Key** *(optional, required for `.ai` and `.hoshino` commands)*
- **[PM2](https://pm2.keymetrics.io/)** *(optional, for production process management)*

### 1. Clone the Repository

```bash
git clone https://github.com/XNS-ivy/Hoshino.git
cd Hoshino
```

### 2. Configure Backend Environment

```bash
cd Hoshino-Backend
cp .env.example .env
```

Edit `Hoshino-Backend/.env` with your PostgreSQL credentials and optional keys:

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `3040` | Backend HTTP & WebSocket server port |
| `POSTGRES_HOST` | `localhost` | PostgreSQL host |
| `POSTGRES_PORT` | `5432` | PostgreSQL port |
| `POSTGRES_DB` | `hoshino` | PostgreSQL database name |
| `POSTGRES_SQL_USERNAME` | `hoshino` | PostgreSQL username |
| `POSTGRES_SQL_PASSWORD` | `12345678` | PostgreSQL password |
| `GEMINI_API_KEY` | — | Google Gemini API key for multimodal `.ai` and `.hoshino` commands |
| `CORS_ORIGINS` | — | *(Optional)* Comma-separated allowed CORS origins (allows all origins when unset) |
| `LOGS_FOLDER_NAME` | `logs` | *(Optional)* Directory name for rotating backend log files |

### 3. Install Dependencies

```bash
# Backend
cd Hoshino-Backend
bun install

# Frontend
cd ../Hoshino-Frontend
bun install
```

### 4. Run in Development

Start the backend and frontend in separate terminals:

```bash
# Terminal 1 — Backend (http://localhost:3040)
cd Hoshino-Backend
bun run dev

# Terminal 2 — Frontend (http://localhost:3041)
cd Hoshino-Frontend
bun run dev
```

Open `http://localhost:3041` in your browser, create a new agent, and link it with WhatsApp via QR Code or Pairing Code.

### 5. Production Deployment (PM2)

`Hoshino-Backend/ecosystem.config.cjs` manages both `hoshino-backend` (port `3040`) and `hoshino-frontend` (port `3041`):

```bash
cd Hoshino-Backend
bun run pm2:start     # Start both services
bun run pm2:status    # Check process status
bun run pm2:logs      # Tail live logs
bun run pm2:restart   # Restart processes
bun run pm2:stop      # Stop processes
```

---

## Command Reference

Commands use each agent's configured prefix (default: `.`). All **93 single-responsibility commands** respect global agent toggles, per-group toggles, role permissions (`user`, `admin`, `owner`), and anti-spam limits.

<details>
<summary><strong>Blue Archive (15 commands)</strong></summary>

| Command | Aliases | Description |
| :--- | :--- | :--- |
| `gacha` | `pull` | Blue Archive Gacha simulator with configurable rates (default 3% 3★, 18.5% 2★, 78.5% 1★) and 10-pull guarantee |
| `daily` | — | Claim daily Sensei bonus (Pyroxenes, Credits, Activity Reports, and Raid/Bounty ticket refresh) |
| `spark` | — | Exchange Recruitment Spark Points (`200` default) for a guaranteed 3★ student |
| `eleph` | `claimeleph`, `claim` | Inspect duplicate student Elephs and exchange them for Pyroxenes |
| `mystudent` | `students`, `pyroxene` | View Pyroxene balance, recruited student roster by star grade (1★–5★), UE status, and bonds |
| `student` | `ba`, `murid`, `schale` | Look up complete Blue Archive student profiles and artwork from SchaleDB |
| `upgrade` | `levelup`, `skillup`, `gearup`, `mystic` | Upgrade student levels (1–90), EX/Sub skills, Equipment (T1–T9), and Mystic Star/UE |
| `inventory` | `bag`, `materials` | View SchaleDB upgrade materials, blueprints, credits, and tickets |
| `squad` | `party` | Configure your 4 Striker + 2 Special combat formation |
| `raid` | `boss`, `totalassault`, `grandassault` | Playable Total/Grand Assault Raid Boss combat (Normal–Torment) with drops, guides, and leaderboards |
| `weeklyboss` | `bounty` | Challenge Kivotos Weekly Boss Bounty for targeted school upgrade materials and rewards |
| `duel` | `pvp`, `tactical`, `bet`, `taruhan` | Challenge another Sensei to a Tactical PvP Duel with Pyroxene or Credit wagering |
| `momotalk` | `momo`, `talk`, `bond`, `affection` | Interactive MomoTalk messaging with Kivotos expression avatars, bond progression, and Memorial Lobby unlocks |
| `hoshino` | `ojisan`, `oji-san`, `takanashi` | Multimodal Takanashi Hoshino AI persona (SchaleDB-grounded) with command dispatch and mood reaction stickers |
| `hoshinoemote` | `hoshinoreact`, `hemote`, `emote` | Send curated Takanashi Hoshino facial expression reaction stickers (`list` or mood alias) with creator credits |

</details>

<details>
<summary><strong>Downloaders (7 commands)</strong></summary>

| Command | Aliases | Description |
| :--- | :--- | :--- |
| `youtube` | `yt`, `ytdl`, `ytmp4`, `ytmp3`, `play` | Download YouTube videos (MP4) or audio/music (MP3) with song title search |
| `tiktok` | `tt`, `ttdl`, `ttmp3`, `ttaudio`, `ttvideo` | Download watermark-free TikTok videos, audio MP3, or photo slides |
| `instagram` | `ig`, `igdl`, `reels`, `threads` | Download Instagram Posts, Reels, Carousels, and Threads photos/videos |
| `twitter` | `tw`, `twdl`, `x`, `xdl` | Download videos, photos, and GIFs from X (Twitter) |
| `facebook` | `fb`, `fbdl`, `fbdown` | Download public videos, Reels, and photos from Facebook |
| `spotify` | `sp`, `spdl` | Download Spotify music tracks as MP3 |
| `pinterest` | `pin`, `pindl` | Search wallpapers/fanart or download HD images from Pinterest |

</details>

<details>
<summary><strong>Group Management (32 commands — Group Chat)</strong></summary>

| Command | Aliases | Access | Description |
| :--- | :--- | :--- | :--- |
| `bot` | `listen` | Group Admin | Query or toggle bot listening status in the group (`on` / `off`) |
| `enablebot` | — | Group Admin | Enable bot listening and command execution in the group |
| `disablebot` | — | Group Admin | Disable bot listening and command execution in the group |
| `enablecmd` | `gencmd` | Group Admin | Enable a specific command in the group |
| `disablecmd` | `discCmd` | Group Admin | Disable a specific command in the group |
| `welcome` | `enablewelcome`, `disablewelcome` | Group Admin | Toggle or check member join welcome messages |
| `setwelcome` | — | Group Admin | Customize or reset group welcome template (`{user}`, `{group}`, `{count}`) |
| `goodbye` | `enablegoodbye`, `disablegoodbye`, `left` | Group Admin | Toggle or check member leave farewell messages |
| `setgoodbye` | — | Group Admin | Customize or reset group goodbye template (`{user}`, `{group}`, `{count}`) |
| `cooldown` | `antispam` | Group Member / Admin | Check or configure group command cooldown, quota, and anti-spam auto-blacklist limits |
| `antilink` | — | Group Admin | Toggle passive Anti-Link auto-deletion for non-admin URLs |
| `antitoxic` | `wordfilter`, `toxicfilter` | Group Admin | Toggle Anti-Toxic word filtering and manage blocked word lists |
| `note` | `notes`, `faq` | Group Member | Retrieve or list persistent group Notes / FAQ entries |
| `addnote` | `setnote`, `addfaq` | Group Admin | Create or update a persistent group Note / FAQ entry |
| `delnote` | `rmnote`, `delfaq` | Group Admin | Delete a persistent group Note / FAQ entry |
| `autodelete` | — | Group Admin | Add a user to the group's auto-delete list |
| `disableautodelete` | `delautodelete` | Group Admin | Remove a user from the auto-delete list |
| `delete` | `del`, `d` | Group Admin | Delete a replied user or bot message |
| `kick` | — | Group Admin | Remove a target member from the group |
| `add` | `addmember` | Group Admin | Add user(s) to the group by phone number or reply |
| `promote` | `makeadmin` | Group Admin | Promote participant(s) to Group Admin |
| `demote` | `unadmin` | Group Admin | Demote Group Admin(s) back to regular member |
| `opengroup` | `open`, `buka` | Group Admin | Open group chat so all participants can send messages |
| `closegroup` | `close`, `tutup` | Group Admin | Set group chat to announcement-only mode (admins only) |
| `linkgroup` | `grouplink`, `invitelink` | Group Admin | Fetch the group's WhatsApp invite link |
| `revokelink` | `resetlink`, `revokeinvite` | Group Admin | Reset the group invite link, invalidating older URLs |
| `ephemeral` | `disappearing` | Group Admin | Inspect or set group disappearing messages timer (`off`, `24h`, `7d`, `90d`) |
| `joinrequests` | `joinlist`, `pendingjoin` | Group Admin | List pending group join requests awaiting admin approval |
| `approve` | `approvejoin` | Group Admin | Approve `all` or specified pending group join requests |
| `reject` | `rejectjoin` | Group Admin | Reject `all` or specified pending group join requests |
| `hidetag` | `ht` | Group Admin | Broadcast text or media silently mentioning every group participant |
| `tagall` | `everyone`, `mentionall` | Group Admin | List and mention all group participants visibly |

</details>

<details>
<summary><strong>Owner (7 commands — Bot Owner Only)</strong></summary>

| Command | Aliases | Description |
| :--- | :--- | :--- |
| `blacklist` | `blockuser` | Block a user from executing bot commands and sync WhatsApp contact block |
| `whitelist` | `unblockuser` | Remove a user from the agent's blacklist and unblock on WhatsApp |
| `broadcast` | `bc`, `bcgc`, `bcall` | Rate-limited announcement broadcast (`--gc`, `--pc`, `--all`, `--preview`, `--delay=N`) |
| `story` | `poststatus`, `wastatus` | Publish text, photo, video, or audio WhatsApp Status updates (`status@broadcast`) |
| `privacy` | `privasi`, `waprivacy` | Inspect & configure WhatsApp privacy settings, Anti-Call, Auto-Read, and Status automations |
| `buttonmode` | `buttons`, `btnmode`, `interactive` | Toggle per-agent interactive nativeFlow button menus vs legacy plain-text replies & hybrid panel edits |
| `botprofile` | `setbotprofile` | Update the bot account's WhatsApp profile photo, About/Bio text, or push name |

</details>

<details>
<summary><strong>Utility (30 commands)</strong></summary>

| Command | Aliases | Description |
| :--- | :--- | :--- |
| `help` | `menu` | Display a dynamic command menu tailored to your role and chat context |
| `ping` | `p` | Check bot response latency, memory, and uptime |
| `ai` | `ask`, `gemini`, `gpt` | Multimodal neutral Google Gemini AI assistant (text, images, voice notes, stickers, videos, PDF/text) |
| `sticker` | `s`, `stiker`, `stc` | Convert images, videos, or GIFs into WhatsApp WebP stickers (`crop`, `cover`, `fps`, watermark flags) |
| `soundsticker` | `ssticker`, `ss`, `stikersuara`, `stickeraudio` | Convert audio-bearing videos into native WhatsApp Sound Stickers (`field 134`) |
| `qc` | `quote`, `quotesticker` | Render Quote Chat Bubble stickers (`--light`, `--dark`, `--hoshino`, `--mood=<mood>`) |
| `brat` | `bratsticker` | Render minimalist Brat typography WebP stickers (`--dark` inverted optional) |
| `swm` | `take`, `wm`, `steal`, `renamepack` | Rewrite sticker EXIF pack metadata while preserving Sound Sticker audio |
| `toimg` | `topng`, `stickertoimg` | Convert WhatsApp stickers back into PNG images |
| `tovideo` | `tomp4`, `togif` | Convert animated stickers or Sound Stickers into H.264 MP4/GIF (retaining audio) |
| `toaudio` | `tomp3`, `extractaudio` | Extract MP3 (`audio/mpeg`) from videos, Voice Notes, or Sound Stickers |
| `tovn` | `ptt`, `voicenote` | Convert audio, video, or Sound Sticker audio into Ogg/Opus Voice Notes |
| `toptv` | `ptv`, `videonote` | Convert videos or animated stickers into circular `512x512` Video Notes (`ptv: true`) |
| `btntest` | `testbutton`, `buttontest` | Interactive quick-reply button dispatch readiness test |
| `poll` | `polling`, `vote` | Create native single or multi-choice WhatsApp Polls |
| `pollresult` | `pollresults`, `hasilpoll` | Aggregate decrypted WhatsApp Poll vote counts and voter `@mentions` |
| `event` | `acara`, `jadwal` | Schedule native WhatsApp Events with optional call links and RSVP tracking |
| `eventresult` | `eventrsvp`, `hasilevent` | Show Going / Maybe / Not Going RSVP tallies and participant `@mentions` |
| `pinmsg` | `pinmessage`, `sematkan` | Pin a replied message in chat (`24h`, `7d`, `30d`) |
| `unpinmsg` | `unpinmessage`, `lepaspin` | Unpin a replied message from chat |
| `album` | `carousel` | Bundle 2–10 image/video URLs into a native WhatsApp media album |
| `remind` | `reminder`, `ingatkan`, `reminders` | Schedule, list, or cancel PostgreSQL-backed persistent reminders |
| `afk` | `away` | Enable persistent AFK status with optional reason and auto-reply on mentions/replies |
| `getpp` | `pp`, `avatar`, `pfp` | Fetch HD WhatsApp profile pictures for users, phone numbers, or groups |
| `cekwa` | `checkwa`, `iswa`, `onwa` | Verify phone number WhatsApp registration (`onWhatsApp`) and flag Business accounts |
| `bio` | `about`, `whois`, `fetchstatus` | Inspect WhatsApp About/Bio status, Business Profile metadata, and avatar preview |
| `channelinfo` | `newsletter`, `chinfo`, `saluran` | Fetch WhatsApp Channel (`@newsletter`) metadata from invite links or JIDs |
| `whatanime` | `sauce`, `traceanime`, `animename` | Identify anime title, episode, and timestamp from an image or sticker via Trace.moe |
| `qrcode` | `qr` | Generate a QR code image from text or a URL |
| `math` | `calc`, `mathjs` | Evaluate mathematical expressions using `mathjs` |

</details>

<details>
<summary><strong>Waifu Images (2 commands)</strong></summary>

| Command | Aliases | Description |
| :--- | :--- | :--- |
| `sfw` | `waifuimages`, `waifusfw`, `waifu`, `waifupict` | Fetch random or tagged SFW anime waifu images via NekosAPI |
| `nsfw` | `waifunsfw`, `waifu-nsfw` | Fetch random or tagged NSFW anime waifu images via NekosAPI |

</details>

---

## API Overview

The backend runs on `http://localhost:3040` by default and exposes seven route groups:

| Group | Base Path | Highlights |
| :--- | :--- | :--- |
| **Agents & Settings** | `/api/agents` | Agent CRUD & reconnect, general settings (`buttonmode`, Anti-Call, Auto-Status, templates), story publishing (`POST /story`), owners, blacklist, autodelete, global/group command matrices, group moderation flags (`Anti-Link`, `Anti-Toxic`), Sensei roster & Eleph conversion, and Blue Archive economy settings |
| **Messages & Real-Time** | `/api/agents/:id` | Live WebSocket stream (`WS /ws`), 9-type message dispatch (`POST /messages`), local LLM unread chat summary (`POST /chats/:jid/summarize`), message actions react/edit/delete/pin (`POST /messages/:msgId/action`), thread management archive/pin/mute/read (`PATCH /chats/:jid`), chat history, decrypted media serving, and avatars |
| **Database & Migration** | `/api/database` | Storage & table metrics (`/stats`), retention settings (`/settings`), log stats & flushing (`/logs`), manual pruning (`/clean`), `VACUUM FULL` (`/vacuum`), cross-agent migration preview & execution (`/migrate/preview`, `/migrate`) |
| **Cookies** | `/api/cookies` | Manage per-platform Netscape/JSON cookies dynamically for `yt-dlp` & web extractors |
| **Crashlytics** | `/api/crashlytics` | KPI summary & 24h trend (`/summary`), grouped issues & details (`/issues`), client report ingestion (`/report`), local LLM crash triage (`POST /issues/:id/triage`), status triage (`/issues/:id/status`, `/clear`), pipeline test (`/test`) |
| **Analytics** | `/api/analytics` | Measurement Protocol ingestion (`/collect`, `/user-properties`), Overview KPIs (`/overview`), Realtime 30m DebugView (`/realtime`), Events & parameter drill-down (`/events`), Top Commands & P95 latency (`/commands`), Blue Archive economy (`/bluearchive`), Users & retention (`/users`), HTTP API latency (`/http`), JSON/CSV export (`/export`), and External App API keys (`/apps`) |
| **System & OTA** | `/api/system` | Container health/version probe (`/version` returning runtime, `bundleVersion`, `activeSlot`, `dbConnected`, and local LLM readiness) + authenticated PGlite WAL shutdown (`/shutdown`) for atomic Android OTA swaps |

---

## Development Scripts & Code Quality

### Backend (`Hoshino-Backend/`)
```bash
bun run dev        # Start backend with --watch hot reload
bun run build      # Compile standalone minified binary to ./dist/hoshino
bun test           # Run all backend unit tests
bun run typecheck  # Run TypeScript type checking
bun run lint       # Run Biome lint & format check
bun run lint:fix   # Auto-fix Biome issues
bun run format     # Format files with Biome
```

### Frontend (`Hoshino-Frontend/`)
```bash
bun run dev        # Start Vite dev server on :3041
bun run build      # Typecheck (tsc -b) and build production bundle
bun run preview    # Preview production Vite build
bun run typecheck  # Run TypeScript type checking
bun run lint       # Run Oxlint checks
```

### Android Container (`android/`)
- **Install from Releases**: Download the signed `hoshino-android-v*.apk` directly from [GitHub Releases](https://github.com/XNS-ivy/Hoshino/releases/latest) (all official APKs share a persistent release keystore for seamless upgrades), then fetch or update the Layer-2 Node/PGlite/WebUI bundle inside the **OTA & AI** tab.
- **Build Locally**: Open [`android/`](./android/README.md) in **Android Studio Ladybug / Meerkat** (JDK 17+ and Android SDK Platform 35) to sync Gradle (`8.9`), or build the Layer-2 OTA archive locally via `bun run build:android` in `Hoshino-Backend/` (append `-PhoshinoSkipNative=true` if NDK 27 is not installed locally).

---

## CI/CD Workflows

Located in `.github/workflows/`:
- **`ci.yml`** — Runs automatically on pushes and pull requests to `main`: executes Bun install, TypeScript typecheck, and Biome lint for `Hoshino-Backend`, plus typecheck, Oxlint, and production build for `Hoshino-Frontend`.
- **`android-ci.yml`** — Builds the Frontend + Backend Layer-2 OTA bundle dry-run, fetches/caches `nodejs-mobile v18.20.4` (`libnode.so`) & `llama.cpp`, compiles NDK C++ JNI bridges (`hoshino_node_bridge`, `hoshino_llama_jni`), and runs `gradle -p android testDebugUnitTest assembleDebug`.
- **`release-android-ota.yml`** — Triggered on `ota-v*` / `android-v*` tags (or manual `workflow_dispatch`): builds SHA-256 verified `hoshino-ota-bundle.tar.gz` + `manifest.json` alongside a persistent keystore-signed `hoshino-android-v*.apk` (`assembleRelease`), publishing all three assets cleanly to GitHub Releases.
- **`deploy.yml`** — Automated CD workflow running on a **`self-hosted`** GitHub Actions runner: triggers automatically when `CI — Typecheck, Lint & Build` succeeds on `main` (or manually via `workflow_dispatch` for a chosen branch), pulls the latest commits, typechecks the backend, builds the frontend, and reloads PM2 (`pm2 startOrReload ecosystem.config.cjs --update-env`).
- **`sync-private.yml`** — Automatically merges pushes on `main` into the `private` branch.

---

## Repository Statistics

<div align="center">

<p>
  <a href="https://github.com/XNS-ivy/Hoshino/commits/main">
    <img src="https://img.shields.io/github/commit-activity/t/XNS-ivy/Hoshino?style=for-the-badge&logo=git&color=38bdf8&label=Total%20Commits" alt="Total Commits" />
  </a>
  <img src="https://img.shields.io/github/languages/top/XNS-ivy/Hoshino?style=for-the-badge&logo=typescript&logoColor=white&color=3178C6" alt="Top Language" />
  <img src="https://img.shields.io/github/repo-size/XNS-ivy/Hoshino?style=for-the-badge&logo=files&logoColor=white&color=f472b6" alt="Repo Size" />
  <img src="https://img.shields.io/github/languages/code-size/XNS-ivy/Hoshino?style=for-the-badge&logo=github&logoColor=white&color=a78bfa" alt="Code Size" />
  <a href="https://github.com/XNS-ivy/Hoshino/issues">
    <img src="https://img.shields.io/github/issues/XNS-ivy/Hoshino?style=for-the-badge&logo=github&color=fb923c" alt="Open Issues" />
  </a>
  <a href="https://github.com/XNS-ivy/Hoshino/pulls">
    <img src="https://img.shields.io/github/issues-pr/XNS-ivy/Hoshino?style=for-the-badge&logo=github&color=34d399" alt="Pull Requests" />
  </a>
  <a href="https://github.com/XNS-ivy/Hoshino/watchers">
    <img src="https://img.shields.io/github/watchers/XNS-ivy/Hoshino?style=for-the-badge&logo=github&color=60a5fa" alt="Watchers" />
  </a>
</p>

<p>
  <a href="https://github.com/XNS-ivy/Hoshino">
    <img src="https://github-readme-stats-anuraghazra1.vercel.app/api/pin/?username=XNS-ivy&repo=Hoshino&theme=tokyonight&border_radius=10" alt="Hoshino Repository Card" />
  </a>
</p>

<a href="https://www.star-history.com/#XNS-ivy/Hoshino&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=XNS-ivy/Hoshino&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=XNS-ivy/Hoshino&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=XNS-ivy/Hoshino&type=Date" width="720" />
  </picture>
</a>

### Contributors

<a href="https://github.com/XNS-ivy/Hoshino/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=XNS-ivy/Hoshino" alt="Contributors" />
</a>

</div>

---

## Documentation & License

- Internal memory vault & architecture docs: [`docs/README.md`](./docs/README.md), [`docs/MEMORY.md`](./docs/MEMORY.md), [`AGENTS.md`](./AGENTS.md), and legacy backend overview [`Hoshino-Backend/docs/architecture.md`](./Hoshino-Backend/docs/architecture.md)
- Licensed under the [MIT License](./LICENSE) — Copyright (c) 2026 XNS-ivy.

<div align="center">
  <br />
  <img src="https://schaledb.com/images/student/lobby/10005.webp" alt="Takanashi Hoshino Memorial Lobby" width="180" />
  <br />
  <sub><em>"Uhe~ Taking a quick nap, Sensei. Leave the WhatsApp agents to me."</em></sub>
</div>
