---
trigger: always_on
description: "Project architecture, tech stack, runtime tools, language standards, and clean engineering conventions across Hoshino-Backend and Hoshino-Frontend"
---

# Project Architecture, Stack & Engineering Rule

## 1. Workspace Scale & Layout ("Project Weight")

Hoshino is a full-stack multi-tenant **WhatsApp Agent Platform & Real-Time Web Console** organized as a two-app **Bun + TypeScript** workspace alongside a mirrored **Obsidian Internal Memory Vault**:

```text
Hoshino/
├── Hoshino-Backend/          # Bun + ElysiaJS + Baileys + PostgreSQL API & Bot Engine (Port 3040)
├── Hoshino-Frontend/         # React 19 + Vite 8 + React Router Web Console (Port 3041)
├── android/                  # Kotlin + Jetpack Compose self-hosted Android container
├── docs/                     # 1:1 Mirrored Obsidian Internal Memory Vault, architecture/ & tasks/
├── .agents/                  # Workspace AI rules & skills (e.g. ask, figcraft-design, path-resolver)
├── .github/workflows/        # CI (ci.yml), VPS CD deploy (deploy.yml), private branch sync (sync-private.yml)
└── deprecated/               # Archived legacy backend — NEVER modify or treat as active code
```

- **Active Codebases**: Production source resides strictly in `Hoshino-Backend/src/`, `Hoshino-Frontend/src/`, and `android/`.
- **Memory-First Lookup (No External `brain/`)**: Before scanning raw source files, inspect `docs/README.md`, `docs/architecture/README.md`, subsystem MOCs, and `docs/tasks/README.md` (`pending/`, `in-progress/`, `solved/`). Keep `docs/` synchronized 1:1 with source files; NEVER store plans, walkthroughs, or reports in Antigravity's external `brain/` folder.

---

## 2. Core Runtime, Tools & Toolchains

- **Runtime & Package Manager**: **Bun** (`bun install`, `bun run`, `bunx`). Never introduce `npm`, `yarn`, or `pnpm` lockfiles or commands unless explicitly requested.
- **Database**: **PostgreSQL** (`localhost:5432`, DB `hoshino`), accessed natively through **Bun's built-in `SQL` client** (`import { SQL } from "bun"` in `Hoshino-Backend/src/utils/db.ts`) across isolated schemas:
  - `auth.*`: Baileys E2EE credentials (`auth.credentials`), signal keys (`auth.keys`), and runtime metadata (`auth.runtime_metadata`).
  - `public.*`: Agents, chats, messages, commands, RBAC owners/blacklists/autodeletes, group settings, Blue Archive progression, database settings, Crashlytics (`crash_issues`, `crash_events`), and Analytics (`analytics_apps`, `analytics_events`, `analytics_users`).
- **Production Process Manager**: **PM2** (`Hoshino-Backend/ecosystem.config.cjs` manages both `hoshino-backend` and `hoshino-frontend`; `Hoshino-Frontend/ecosystem.config.cjs` supports standalone frontend).
- **CI/CD Automation (`.github/workflows/`)**:
  - `ci.yml`: Runs backend (`bun run typecheck` + `bunx biome lint .`) and frontend (`bun run typecheck` + `bun run lint` + `bun run build`) on `main`.
  - `deploy.yml`: Self-hosted VPS runner pulls `main`, installs deps, runs backend `typecheck` & frontend `build`, then reloads PM2.
  - `sync-private.yml`: Auto-merges `main` into `private`.

---

## 3. Language, TypeScript & Styling Standards

- **Primary Language**: **TypeScript** (`"type": "module"`, ESNext) across both Backend (`typescript ^5.9.3`) and Frontend (`typescript ~6.0.2`).
- **Strict Import Syntax**: `"verbatimModuleSyntax": true` is enabled in both apps — ALWAYS use `import type { ... }` for type-only imports.
- **Human Language**: Strictly **English** for all code identifiers, types, comments, docstrings, logger output, git messages, and `docs/` markdown (`language-rule.md`). Conversational responses may match the user's language (e.g., Indonesian).
- **Frontend Styling**: Custom dark-glassmorphism vanilla CSS design system in `Hoshino-Frontend/src/index.css` (`Outfit` & `JetBrains Mono` fonts, CSS variables `--bg-main`, `--bg-card`, `--primary-cyan`, `--primary-blue`, `--accent-purple`, utility classes `.glass-panel`, `.glass-card`, `.gradient-text`, `.gradient-btn`, `.secondary-btn`, `.danger-btn`) + inline React styles + `lucide-react` icons. Do **not** introduce Tailwind CSS or third-party UI component frameworks without explicit approval.

---

## 4. Hoshino-Backend Conventions (`Hoshino-Backend/`)

### Stack & Key Dependencies
- **Web / WS Framework**: `elysia` (`^1.4.30`) + `@elysiajs/cors` (default HTTP & WebSocket port `3040`).
- **WhatsApp Engine**: `baileys` (`^7.0.0-rc14`) + `@hapi/boom` + `qrcode` / `qrcode-terminal`.
- **Media, Math & AI**: `sharp`, `node-webpmux`, `ffmpeg`, `jimp`, `youtube-dl-exec`, `btch-downloader`, `link-preview-js`, `audio-decode`, `mathjs`, `nekosapi`, `node-cache`, `pino`, and Google Gemini (`GEMINI_API_KEY`).

### Linter, Formatter & TypeScript Config
- **Biome (`Hoshino-Backend/biome.json`)**:
  - **Tabs** indentation (`"indentStyle": "tab"`).
  - **Double quotes (`"`)** and **semicolons `"asNeeded"`** (omit trailing semicolons unless syntactically required).
  - **`organizeImports: "on"`** (`biome check` expects sorted imports).
  - `noExplicitAny: "warn"`, `noNonNullAssertion: "off"`.
- **TypeScript (`Hoshino-Backend/tsconfig.json`)**:
  - `strict: true`, `noUncheckedIndexedAccess: true` (always check array/record lookups before dereferencing), `noImplicitOverride: true` (use `override` keyword), path aliases (`@customTypes/*`, `@services/*`, `@repositories/*`, `@modules/*`, `@routes/*`, `@utils/*`).

### Backend Module & Separation Rules
1. `src/index.ts`: Server bootstrap, CORS, global HTTP Crashlytics & Analytics lifecycle hooks, route mounting, and graceful `SIGINT`/`SIGTERM` telemetry flush.
2. `src/types/`: Shared `ICommand` / `CommandContext` contracts (`command.ts`) and ambient module declarations (`node-webpmux.d.ts`).
3. `src/modules/baileys/`: Multi-tenant WhatsApp `SocketManager` (`socket.ts`), PostgreSQL auth adapter (`auth.ts`), `handlers/`, and `utils/`.
4. `src/repositories/`: **All SQL queries live here**, written with parameterized tagged templates (``sql`...` ``) and transactional guards where multi-table writes occur.
5. `src/services/`: Stateful singletons and cross-cutting engines (`commandLoader.ts`, `contextBuilder.ts`, `wsManager.ts`, `crashlytics.ts`, `analytics.ts`, `databaseMaintenance.ts`).
6. `src/routes/`: Thin Elysia REST/WS controllers validating inputs, calling services/repositories, and returning consistent `{ success, data?, message? }` envelopes.
7. `src/commands/<category>/`: **Single-Responsibility Command Rule**:
   - **1 Command Purpose = 1 Dedicated `.ts` File** under `bluearchive/`, `group/`, `utility/`, `downloaders/`, `owner/`, or `waifuImages/`.
   - `name: string[]` may only hold true synonyms for the exact same action — never merge distinct commands into one file that switches on `ctx.commandName`.
8. `src/utils/`: Reusable infrastructure helpers (`db.ts`, `logger.ts`, `ai.ts`, `schaledb.ts`, `momotalkScraper.ts`, `media.ts`, `sticker.ts`, downloaders). Use `logger` from `src/utils/logger.ts` for operational logs so Crashlytics breadcrumbs stay intact.

---

## 5. Hoshino-Frontend Conventions (`Hoshino-Frontend/`)

### Stack & Key Dependencies
- **UI Framework & Build Tool**: **React 19** (`^19.2.8`) + **Vite 8** (`^8.2.0` with `@vitejs/plugin-react`), **React Router DOM v7** (`^7.18.2`), `lucide-react`, and `qrcode.react`.
- **Dev Proxy & API Base URL**: Vite dev server listens on port `3041` (`host: '0.0.0.0'`) and proxies `/api` to `http://localhost:3040` (`ws: true`). Runtime REST calls resolve `API_BASE_URL` on port `3040`.

### Linter & TypeScript Config
- **Oxlint (`Hoshino-Frontend/.oxlintrc.json`)**: Enables `react`, `typescript`, and `oxc` plugins with `react/rules-of-hooks: "error"` and `react/only-export-components: "warn"`.
- **TypeScript (`Hoshino-Frontend/tsconfig.app.json`)**: `ESNext` target + `DOM`, `jsx: "react-jsx"`, `verbatimModuleSyntax: true`, `noFallthroughCasesInSwitch: true`.

### Frontend Architecture & Separation Rules
1. `src/main.tsx`: Install global telemetry handlers (`installGlobalCrashHandlers()`, `installGlobalAnalyticsHandlers()`) before mounting `<CrashErrorBoundary><App /></CrashErrorBoundary>`.
2. `src/App.tsx`: Route table (`/`, `/agents/:agentId`, `/analytics`, `*`) plus `RouteAnalyticsTracker`.
3. `src/types.ts`: Shared frontend TypeScript contracts kept aligned with backend response shapes.
4. `src/services/`:
   - `api.ts`: Centralized typed Fetch client and response-envelope error handling. Add new REST calls here cleanly.
   - `analyticsTracker.ts`: Batched browser telemetry queue (`sendBeacon` + `keepalive` fallback).
   - `crashReporter.ts`: Client error/rejection & 20-item UI breadcrumb reporter.
5. `src/pages/`: Route-level pages (`AgentListPage`, `AgentDetailPage`, `AnalyticsPage`, `NotFoundPage`).
6. `src/components/`: Organized cleanly by domain subfolder (`analytics/`, `chat/`, `dashboard/`, `modals/`, `settings/`) plus root modals & `CrashErrorBoundary.tsx`. Keep components focused and avoid non-component exports mixed with React components to satisfy `react/only-export-components`.

---

## 6. Required Pre-Completion Verification Checklist

Always run the matching checks before reporting a coding or documentation task complete:
1. **Backend (`cd Hoshino-Backend`)**: `bun run typecheck` and `bun run lint` (or `bunx biome lint .`).
2. **Frontend (`cd Hoshino-Frontend`)**: `bun run typecheck`, `bun run lint`, and `bun run build`.
3. **Obsidian Docs (`docs/`)**: Update corresponding notes/MOCs + `docs/tasks/` (`README.md` and task stage note), then run `bun run .agents/skills/path-resolver/scripts/resolve-path.ts --audit`.
