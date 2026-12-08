---
tags: [moc, root, internal-memory, hoshino]
aliases: [Hoshino Knowledge Base, Workspace Master Index]
updated: 2026-12-08
---

# 🌌 Hoshino Workspace - Internal Memory Hub (Obsidian Vault)

> [!NOTE]
> This file is the **Primary Map of Content (MOC)** serving as the AI Agent's persistent internal memory and the developer's Obsidian navigation hub.
> Every script directory under `Hoshino-Backend/src/` and `Hoshino-Frontend/src/` mirrors **1:1** into `docs/`, combining **vault-root Obsidian Wikilinks** (`[[Subfolder/Note|Label]]`) for graph navigation with **relative Markdown source links** (`[file.ts](../...)`) for direct IDE/editor code jumps.

---

## 🧭 Subsystem Navigation Map

```mermaid
graph TD
    MOC["[[README|Internal Memory Hub]]"]
    MEM["[[MEMORY|Project Memory & Gotchas]]"]
    URG["[[URGENT_TASKS|Urgent Tasks Queue]]"]
    TASKS["[[tasks/README|Task Tracker (pending / in-progress / solved)]]"]
    ARCH["[[architecture/README|Architecture Blueprints]]"]
    REG["[[FILE_REGISTRY|Master File Registry]]"]
    IDX["[[codebase/INDEX|Codebase Symbol Index]]"]
    BE["[[Hoshino-Backend/README|Hoshino Backend]]"]
    FE["[[Hoshino-Frontend/README|Hoshino Frontend]]"]
    AND["[[android/README|Hoshino Android]]"]

    MOC --> MEM
    MOC --> URG
    MOC --> TASKS
    MOC --> ARCH
    MOC --> REG
    MOC --> IDX
    MOC --> BE
    MOC --> FE
    MOC --> AND

    subgraph Backend Subsystems
        BE --> B_IDX["[[Hoshino-Backend/index|index.ts]]"]
        BE --> B_TYP["[[Hoshino-Backend/types/README|Command Types]]"]
        BE --> B_MOD["[[Hoshino-Backend/modules/baileys/README|Baileys Engine]]"]
        BE --> B_SRV["[[Hoshino-Backend/services/README|Services]]"]
        BE --> B_REPO["[[Hoshino-Backend/repositories/README|Repositories]]"]
        BE --> B_ROUTE["[[Hoshino-Backend/routes/README|API Routes]]"]
        BE --> B_CMD["[[Hoshino-Backend/commands/README|Commands (93)]]"]
        BE --> B_UTIL["[[Hoshino-Backend/utils/README|Utilities]]"]
    end

    subgraph Frontend Subsystems
        FE --> F_APP["[[Hoshino-Frontend/App|App.tsx]]"]
        FE --> F_MAIN["[[Hoshino-Frontend/main|main.tsx]]"]
        FE --> F_TYP["[[Hoshino-Frontend/types|types.ts]]"]
        FE --> F_PAGE["[[Hoshino-Frontend/pages/README|Pages]]"]
        FE --> F_SRV["[[Hoshino-Frontend/services/README|Services]]"]
        FE --> F_COMP["[[Hoshino-Frontend/components/README|Components (42)]]"]
    end

    subgraph Android Container
        AND --> A_CONT["[[android/container/README|container/]]"]
        AND --> A_BRIDGE["[[android/bridge/HoshinoWebBridge|bridge/]]"]
        AND --> A_UI["[[android/ui/README|ui/ (Compose)]]"]
    end
```

---

## 📁 Mirrored Workspace Structure

| Source Path | Folder / Note MOC | Direct Source Link | Architectural Scope |
| :--- | :--- | :--- | :--- |
| `AGENTS.md` | Agent Operational Hub | [AGENTS.md](../AGENTS.md) | Top-level workspace invariants, skill dispatch & mandatory verification checklist |
| `docs/MEMORY.md` | [[MEMORY\|MEMORY.md]] | [memory/](./memory/) | Active baseline, verified milestones (`01`), CI/Baileys gotchas & refactor watch list (`02`) |
| `docs/URGENT_TASKS.md` | [[URGENT_TASKS\|URGENT_TASKS.md]] | [URGENT_TASKS.md](./URGENT_TASKS.md) | Active ad-hoc urgent blocker/hotfix queue (auto-cleared upon completion) |
| `docs/tasks/` | [[tasks/README\|tasks/README]] | [tasks/](./tasks/) | Stage-based task folders (`pending/`, `in-progress/`, `solved/`) with per-task blueprints |
| `docs/architecture/` | [[architecture/README\|architecture/README]] | [architecture/](./architecture/) | Cross-cutting system blueprints (Self-Hosted Analytics, FigCraft MCP tooling) |
| `docs/FILE_REGISTRY.md` | [[FILE_REGISTRY\|FILE_REGISTRY.md]] | [file_registry/](./file_registry/) | Inventory of tests, configs, FigCraft designs, CI workflows, docs & `.agents/` (`01`..`03`) |
| `docs/codebase/` | [[codebase/INDEX\|codebase/INDEX]] | [codebase/](./codebase/) | Auto-generated 1:1 symbol & `#Lstart-Lend` index with TF-IDF search (`code-search`) |
| `Hoshino-Backend/src/index.ts` | [[Hoshino-Backend/index\|index.ts]] | [index.ts](../Hoshino-Backend/src/index.ts) | Elysia HTTP server boot, analytics/crashlytics hooks & shutdown flush |
| `Hoshino-Backend/src/types/` | [[Hoshino-Backend/types/README\|types/README]] | [types/](../Hoshino-Backend/src/types/) | Core `ICommand`, `CommandContext`, `MessageKind` & `ParsedQuotedMessage` contracts |
| `Hoshino-Backend/src/modules/baileys/` | [[Hoshino-Backend/modules/baileys/README\|modules/baileys/README]] | [modules/baileys/](../Hoshino-Backend/src/modules/baileys/) | Multi-tenant WhatsApp socket manager, PostgreSQL auth, handlers & parsers |
| `Hoshino-Backend/src/services/` | [[Hoshino-Backend/services/README\|services/README]] | [services/](../Hoshino-Backend/src/services/) | `CommandLoader`, `ContextBuilder`, `WSManager`, DB Maintenance, Crashlytics & Analytics |
| `Hoshino-Backend/src/repositories/` | [[Hoshino-Backend/repositories/README\|repositories/README]] | [repositories/](../Hoshino-Backend/src/repositories/) | PostgreSQL persistence (agents, commands, messages, gacha/BA, momo, DB health, migration) |
| `Hoshino-Backend/src/routes/` | [[Hoshino-Backend/routes/README\|routes/README]] | [routes/](../Hoshino-Backend/src/routes/) | Elysia REST & WebSocket routers (`/agents`, `/messages`, `/database`, `/crashlytics`, `/analytics`) |
| `Hoshino-Backend/src/commands/` | [[Hoshino-Backend/commands/README\|commands/README]] | [commands/](../Hoshino-Backend/src/commands/) | All 93 single-responsibility commands (`bluearchive`, `group`, `utility`, `downloaders`, `owner`, `waifuImages`) |
| `Hoshino-Backend/src/utils/` | [[Hoshino-Backend/utils/README\|utils/README]] | [utils/](../Hoshino-Backend/src/utils/) | SQL pool, Crashlytics-hooked logger, Gemini AI, SchaleDB, MomoTalk, media & scrapers |
| `Hoshino-Frontend/src/` | [[Hoshino-Frontend/README\|Hoshino-Frontend/README]] | [Hoshino-Frontend/src/](../Hoshino-Frontend/src/) | Entrypoint (`main.tsx`), Router (`App.tsx`), `types.ts`, 4 pages, 3 services & 42 components |
| `android/` | [[android/README\|android/README]] | [android/](../android/) | Kotlin + Jetpack Compose self-hosted Hoshino Android container shell, `ForegroundService`, process supervisor & WebView bridge |
| `.agents/rules/` | Workspace AI Rules (`13`) | [rules/](../.agents/rules/) | `always_on` architecture, memory, language, modularization, search, scratch, urgent, task & auto-skill rules + `model_decision` Baileys, FigCraft & Android rules |
| `.agents/skills/` | Workspace Skills (`11`) | [skills/](../.agents/skills/) | `ask`, `code-search`, `path-resolver`, `project-memory`, `urgent-tasks`, `commit`, `skill-router`, `hoshino-backend`, `hoshino-frontend`, `android-container`, `figcraft-design` (full list in [[file_registry/03_DOCS_AND_AGENTS\|Registry 03]]) |
| `.github/workflows/` | CI/CD Automation | [workflows/](../.github/workflows/) | GitHub Actions (`ci.yml`, `deploy.yml`, `sync-private.yml`) |

---

## ⚡ AI Agent & Vault Conventions
1. **Memory First**: Check [[URGENT_TASKS|URGENT_TASKS.md]], [[MEMORY|MEMORY.md]], the relevant subsystem MOC, and [[codebase/INDEX|docs/codebase/INDEX.md]] (`search-code.ts --query`) before scanning raw `.ts`/`.tsx`/`.kt` files.
2. **Continuous 1:1 Sync**: Every `.ts`/`.tsx`/`.kt` file created, refactored, or deleted must stay synchronized 1:1 with its mirrored `docs/` note, folder MOC, and auto-generated `docs/codebase/` mirror (`bun run .agents/skills/code-search/scripts/search-code.ts --sync`).
3. **Dual Linking Standard**:
   - **Note-to-Note (Obsidian Graph)**: Always use vault-root wikilinks `[[Subfolder/NoteName|Label]]` without `./`, `../`, `docs/`, or enclosing backticks (matching `docs/.obsidian/app.json`).
   - **Note-to-Source (IDE Code Jump)**: Always include relative local Markdown links (`[file.ts](../../.../Hoshino-Backend/src/...)`) — never hardcoded `C:/` or `file:///` paths. Use [resolve-path.ts](../.agents/skills/path-resolver/scripts/resolve-path.ts) (`--link` / `--audit`) to compute and validate links.
4. **Language Rule**: All code, comments, and documentation in `docs/` must strictly be written in English.
5. **Task & Urgent Tracking**: Record planned tasks in [[tasks/README|Task Tracker Hub (`docs/tasks/`)]] (archive key lessons into [[MEMORY|docs/MEMORY.md]] / `docs/memory/` before pruning verified `solved/` files) and ad-hoc urgent hotfixes in [[URGENT_TASKS|docs/URGENT_TASKS.md]] (auto-cleared on completion).
6. **Zero External `brain/` Artifacts**: All plans, cross-cutting architecture blueprints (`docs/architecture/`), and verification summaries belong inside `docs/` — never write project artifacts into Antigravity's external `<appDataDir>/brain/` folder.
