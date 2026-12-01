<div align="center">

<img src="https://schaledb.com/images/student/portrait/10005.webp" alt="Takanashi Hoshino" height="280" />

# Hoshino

**Multi-Instance WhatsApp Bot Platform & Real-Time Web Console**

*Powered by Bun, ElysiaJS, Baileys, PostgreSQL, and React + Vite*

<p>
  <a href="https://github.com/XNS-ivy/Hoshino/actions/workflows/ci.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/XNS-ivy/Hoshino/ci.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=CI" alt="CI Status" />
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
</p>

<p>
  <img src="https://count.getloli.com/@XNS-ivy-Hoshino?name=XNS-ivy-Hoshino&theme=moebooru&padding=7&offset=0&align=top&scale=1&pixelated=1&darkmode=auto" alt="Repository Visitors" />
  <br />
  <sub>Repository Visitors</sub>
</p>

</div>

---

Hoshino lets you run multiple isolated WhatsApp agent sessions from a single backend, manage chats and per-agent rules through a live WebSocket dashboard, monitor PostgreSQL storage and self-hosted Crashlytics telemetry, and deploy a modular command suite featuring an integrated **Blue Archive RPG/Gacha ecosystem**, **Google Gemini AI personas**, media downloaders, and group moderation tools.

---

## Key Features

### Multi-Instance WhatsApp Engine (`Hoshino-Backend`)
- **Isolated Multi-Tenant Sessions**: Run multiple concurrent WhatsApp accounts backed by PostgreSQL auth state (`auth.credentials`, `auth.keys`) via Baileys (`^7.0.0-rc14`).
- **Flexible Authentication & Stability**: Supports both **QR Code** and **Pairing Code** onboarding, automatic reconnection, and an automatic WhatsApp Web version resolver with PostgreSQL last-known-good fallback (`auth.runtime_metadata`).
- **Bidirectional LID & Phone Number Resolution**: Automatically resolves and syncs WhatsApp `@lid` and `@s.whatsapp.net` identities across bot owners, group admins, blacklists, and player profiles.
- **Dynamic Command Pipeline**: Auto-discovers single-responsibility command modules with message deduplication, per-user/per-group sliding-window anti-spam cooldowns (with configurable auto-blacklist threshold), global and per-group command toggles, and lazy-resolved `CommandContext`.
- **Automated Maintenance**: Built-in 6-hour background scheduler for message retention pruning, media bloat stripping, and log file rotation.

### Real-Time Web Console (`Hoshino-Frontend`)
- **Multi-Agent Dashboard**: Create, reconnect, inspect, and delete WhatsApp agent instances with live status metrics and QR/Pairing guides.
- **Live Chat Console**: Send and receive WhatsApp messages (text, images, videos, documents, locations, contacts, replies) in real time over WebSockets (`/api/agents/:id/ws`).
- **Per-Agent Configuration (8 Tabs)**: Manage General behavior (custom prefix, welcome/goodbye messages, auto-read, typing indicator, anti-spam cooldown), Blue Archive economy rules, Sensei player profiles, Owners, Blacklist, Auto-Delete targets, Global Command Toggles, and per-group settings/command matrices.
- **Database Monitor & Cross-Agent Migration**: Inspect PostgreSQL table sizing, configure retention policies, flush logs, trigger manual pruning or `VACUUM FULL`, and atomically migrate agent-scoped records between agents with pre-flight row previews.
- **Self-Hosted Crashlytics**: PostgreSQL-backed crash aggregation across `backend`, `frontend`, `http`, `socket`, and `command` platforms with SHA-256 fingerprint deduplication, logger breadcrumb ring buffers, 24-hour trends, issue triage (`open` / `resolved` / `ignored`), and automatic React `CrashErrorBoundary` reporting.
- **Self-Hosted Hoshino Analytics (Firebase Analytics Alternative)**: Built-in PostgreSQL product & bot telemetry accessible via both the Navbar Modal and `/analytics`, featuring **Realtime (30m) DebugView**, **DAU/WAU/MAU & 7-day Cohort Retention**, **7×24 Activity Heatmap**, **Top Commands & P95 Latency Leaderboard**, **Anti-Spam Funnel**, **Blue Archive Economy Metrics**, **HTTP API Latency**, **CSV/JSON Export**, and a **Measurement Protocol API + SDK** with managed API keys for external apps.

### Bot Capabilities
- **Blue Archive Ecosystem**: Official-rate Gacha simulator, Spark & Eleph exchange, Student upgrades (Level 1–90, Skills, Gear T1–T9, Mystic/UE) grounded in local **SchaleDB** data, 4 Striker + 2 Special Squads, playable Total Assault Raids & Weekly Bounties, Sensei PvP Duel betting, and interactive MomoTalk bonding.
- **Dual AI Integration (Google Gemini)**: General AI assistant (`.ai`) plus an interactive **Takanashi Hoshino** persona (`.hoshino`) grounded in SchaleDB with role-aware agentic command dispatch.
- **Media Downloaders & Utilities**: Download media from YouTube, TikTok, X (Twitter), Facebook, Spotify, and Pinterest; create/convert stickers, reveal ViewOnce media, trace anime screenshots, generate QR codes, and evaluate math expressions.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Runtime & Tooling** | [Bun](https://bun.sh), TypeScript, PM2 |
| **Backend** | [ElysiaJS](https://elysiajs.com), `@elysiajs/cors`, [Baileys](https://github.com/WhiskeySockets/Baileys), Bun Native PostgreSQL (`SQL`), Pino, NodeCache |
| **Frontend** | React 19, Vite 8, React Router 7, Lucide React, `qrcode.react` |
| **AI & Media** | Google Gemini REST API, SchaleDB, FFmpeg, Sharp, Jimp, `node-webpmux`, `youtube-dl-exec`, `btch-downloader`, `nekosapi`, `mathjs` |
| **Linting & CI/CD** | Biome (Backend), Oxlint (Frontend), GitHub Actions |

---

## Project Structure

```text
Hoshino/
├── .github/workflows/          # CI (typecheck/lint/build), VPS CD deploy, private branch sync
├── Hoshino-Backend/            # Bun + ElysiaJS API server & Baileys multi-instance engine
│   ├── src/
│   │   ├── index.ts            # Server bootstrap, Crashlytics hooks, DB init, agent autostart
│   │   ├── commands/           # 45 single-responsibility command modules across 6 categories
│   │   ├── modules/baileys/    # Multi-tenant SocketManager, PostgreSQL auth, event handlers, WA version resolver
│   │   ├── repositories/       # PostgreSQL persistence (agents, commands, messages, gacha, momo, database, migration)
│   │   ├── routes/             # REST & WebSocket routes (agents, messages, database, crashlytics)
│   │   ├── services/           # CommandLoader, ContextBuilder, WSManager, DatabaseMaintenance, Crashlytics
│   │   └── utils/              # Bun SQL schema init, AI client, SchaleDB, media/sticker/downloader helpers
│   ├── docs/                   # Backend architecture & flow diagrams
│   ├── ecosystem.config.cjs    # PM2 config running both backend (:3040) and frontend (:3041)
│   └── .env.example            # Backend environment variable template
├── Hoshino-Frontend/           # React + Vite web management console
│   ├── src/
│   │   ├── pages/              # AgentListPage, AgentDetailPage, NotFoundPage
│   │   ├── components/         # Dashboard, Chat console, Modals (Auth/DB/Crashlytics/Migrate), Settings tabs
│   │   └── services/           # REST API client & frontend crash reporter
│   └── vite.config.ts          # Dev server (:3041) with /api + WebSocket proxy to :3040
├── docs/                       # Obsidian-compatible internal architecture & module documentation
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
| `GEMINI_API_KEY` | — | Google Gemini API key for `.ai` and `.hoshino` |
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

Commands use each agent's configured prefix (default: `.`). Visibility and execution respect global agent toggles, per-group toggles, role permissions (`user`, `admin`, `owner`), and anti-spam limits.

<details>
<summary><strong>Blue Archive (14 commands)</strong></summary>

| Command | Aliases | Description |
| :--- | :--- | :--- |
| `gacha` | `pull` | Blue Archive Gacha simulator with configurable rates (default 3% 3★, 18.5% 2★, 78.5% 1★) and 10-pull guarantee |
| `daily` | — | Claim daily Sensei bonus (Pyroxenes, Credits, Activity Reports, and Raid/Bounty ticket refresh) |
| `spark` | — | Exchange 200 Spark Points for a guaranteed 3★ student |
| `eleph` | `claimeleph`, `claim` | Inspect duplicate student Elephs and exchange them for Pyroxenes |
| `mystudent` | `students`, `pyroxene` | View Pyroxene balance, recruited student roster by star grade (1★–5★), UE status, and bonds |
| `student` | `ba`, `murid`, `schale` | Look up complete Blue Archive student profiles and artwork from SchaleDB |
| `upgrade` | `levelup`, `skillup`, `gearup`, `mystic` | Upgrade student levels (1–90), EX/Sub skills, Equipment (T1–T9), and Mystic Star/UE |
| `inventory` | `bag`, `materials` | View SchaleDB upgrade materials, blueprints, credits, and tickets |
| `squad` | `party` | Configure your 4 Striker + 2 Special combat formation |
| `raid` | `boss`, `totalassault`, `grandassault` | Playable Total Assault Raid Boss combat (Normal–Torment) with drops, guides, and leaderboards |
| `weeklyboss` | `bounty` | Challenge Kivotos Weekly Boss Bounty for targeted school upgrade materials and rewards |
| `duel` | `pvp`, `tactical`, `bet`, `taruhan` | Challenge another Sensei to a Tactical PvP Duel with Pyroxene or Credit betting |
| `momotalk` | `momo`, `talk`, `bond`, `affection` | Interactive MomoTalk messaging with recruited students to raise Bond Level |
| `hoshino` | `ojisan`, `oji-san`, `takanashi` | Chat with Takanashi Hoshino AI persona (grounded in SchaleDB) with role-aware command dispatch |

</details>

<details>
<summary><strong>Downloaders (6 commands)</strong></summary>

| Command | Aliases | Description |
| :--- | :--- | :--- |
| `youtube` | `yt`, `ytdl`, `ytmp4`, `ytmp3`, `play` | Download YouTube videos (MP4) or audio/music (MP3) |
| `tiktok` | `tt`, `ttdl`, `ttmp3`, `ttaudio`, `ttvideo` | Download watermark-free TikTok videos, audio MP3, or photo slides |
| `twitter` | `tw`, `twdl`, `x`, `xdl` | Download videos, photos, and GIFs from X (Twitter) |
| `facebook` | `fb`, `fbdl`, `fbdown` | Download public videos, reels, and photos from Facebook |
| `spotify` | `sp`, `spdl` | Download Spotify music tracks as MP3 |
| `pinterest` | `pin`, `pindl` | Search wallpapers/fanart or download HD images from Pinterest |

</details>

<details>
<summary><strong>Group Management (12 commands — Group Chat)</strong></summary>

| Command | Aliases | Access | Description |
| :--- | :--- | :--- | :--- |
| `bot` | `listen` | Group Admin | Query or toggle bot listening status in the group (`on` / `off`) |
| `enablebot` | — | Group Admin | Enable bot listening and command execution in the group |
| `disablebot` | — | Group Admin | Disable bot listening and command execution in the group |
| `enablecmd` | `gencmd` | Group Admin | Enable a specific command in the group |
| `disablecmd` | `discCmd` | Group Admin | Disable a specific command in the group |
| `welcome` | `enablewelcome`, `disablewelcome` | Group Admin | Toggle or check member join welcome messages |
| `goodbye` | `enablegoodbye`, `disablegoodbye`, `left` | Group Admin | Toggle or check member leave farewell messages |
| `cooldown` | `antispam` | Group Member / Admin | Check or configure group command cooldown, quota, and anti-spam limits |
| `autodelete` | — | Group Admin | Add a user to the group's auto-delete list |
| `disableautodelete` | `delautodelete` | Group Admin | Remove a user from the auto-delete list |
| `delete` | `del`, `d` | Group Admin | Delete a replied user or bot message |
| `kick` | — | Group Admin | Remove a target member from the group |

</details>

<details>
<summary><strong>Owner (2 commands — Bot Owner Only)</strong></summary>

| Command | Aliases | Description |
| :--- | :--- | :--- |
| `blacklist` | `blockuser` | Block a user from executing bot commands on the current agent |
| `whitelist` | `unblockuser` | Remove a user from the agent's blacklist |

</details>

<details>
<summary><strong>Utility (9 commands)</strong></summary>

| Command | Aliases | Description |
| :--- | :--- | :--- |
| `help` | `menu` | Display a dynamic command menu tailored to your role and chat context |
| `ping` | `p` | Check bot response latency and status |
| `ai` | `ask`, `gemini`, `gpt` | Ask questions to the general Google Gemini AI assistant |
| `sticker` | `s`, `stiker`, `stc` | Convert images, videos, or GIFs into WhatsApp stickers |
| `toimg` | `tovideo`, `tomp4`, `togif` | Convert WhatsApp stickers back into standard image/media files |
| `rvo` | `readviewonce`, `viewonce`, `vo`, `unblur` | Unwrap and reveal ViewOnce photos, videos, or voice notes |
| `whatanime` | `sauce`, `traceanime`, `animename` | Identify anime title, episode, and timestamp from an image or sticker |
| `qrcode` | `qr` | Generate a QR code image from text or a URL |
| `math` | `calc`, `mathjs` | Evaluate mathematical expressions using `mathjs` |

</details>

<details>
<summary><strong>Waifu Images (2 commands)</strong></summary>

| Command | Aliases | Description |
| :--- | :--- | :--- |
| `sfw` | `waifuimages`, `waifusfw`, `waifu`, `waifupict` | Fetch random SFW anime waifu images via NekosAPI |
| `nsfw` | `waifunsfw`, `waifu-nsfw` | Fetch random NSFW anime waifu images via NekosAPI |

</details>

---

## API Overview

The backend runs on `http://localhost:3040` by default and exposes four route groups:

| Group | Base Path | Highlights |
| :--- | :--- | :--- |
| **Agents & Settings** | `/api/agents` | Agent CRUD & reconnect, general settings, owners, blacklist, autodelete, global/group command matrices, Sensei roster management, Blue Archive economy settings |
| **Messages & Real-Time** | `/api/agents/:id` | Live WebSocket stream (`WS /ws`), send messages (`POST /messages`), chat list & history, read receipts, decrypted media serving, profile avatars |
| **Database & Migration** | `/api/database` | Storage & table metrics (`/stats`), retention settings (`/settings`), log stats & flushing (`/logs`), manual pruning (`/clean`), `VACUUM FULL` (`/vacuum`), cross-agent migration preview & execution (`/migrate/preview`, `/migrate`) |
| **Crashlytics** | `/api/crashlytics` | KPI summary & 24h trend (`/summary`), grouped issues & details (`/issues`), client report ingestion (`/report`), issue triage & clearing (`/issues/:id/status`, `/clear`), pipeline test (`/test`) |
| **Analytics** | `/api/analytics` | Measurement Protocol ingestion (`/collect`, `/user-properties`), Overview KPIs (`/overview`), Realtime 30m DebugView (`/realtime`), Events & parameter drill-down (`/events`), Top Commands & P95 latency (`/commands`), Blue Archive economy (`/bluearchive`), Users & retention (`/users`), HTTP API latency (`/http`), JSON/CSV export (`/export`), and External App API keys (`/apps`) |

---

## Development Scripts & Code Quality

### Backend (`Hoshino-Backend/`)
```bash
bun run dev        # Start backend with --watch hot reload
bun run build      # Compile standalone minified binary to ./dist/hoshino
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

---

## CI/CD Workflows

Located in `.github/workflows/`:
- **`ci.yml`** — Runs automatically on pushes and pull requests to `main`: executes Bun install, TypeScript typecheck, and Biome lint for `Hoshino-Backend`, plus typecheck, Oxlint, and production build for `Hoshino-Frontend`.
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

- Internal architecture & subsystem docs: [`docs/README.md`](./docs/README.md) and [`Hoshino-Backend/docs/architecture.md`](./Hoshino-Backend/docs/architecture.md)
- Licensed under the [MIT License](./LICENSE) — Copyright (c) 2026 XNS-ivy.

<div align="center">
  <br />
  <img src="https://schaledb.com/images/student/lobby/10005.webp" alt="Takanashi Hoshino Memorial Lobby" width="180" />
  <br />
  <sub><em>"Uhe~ Taking a quick nap, Sensei. Leave the WhatsApp agents to me."</em></sub>
</div>
