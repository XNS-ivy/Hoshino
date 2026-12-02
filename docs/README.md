---
tags: [moc, root, internal-memory, hoshino]
aliases: [Hoshino Knowledge Base, Workspace Master Index]
updated: 2026-12-02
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
    TASKS["[[tasks/README|Task Tracker (pending / in-progress / solved)]]"]
    ARCH["[[architecture/README|Architecture Blueprints]]"]
    BE["[[Hoshino-Backend/README|Hoshino Backend]]"]
    FE["[[Hoshino-Frontend/README|Hoshino Frontend]]"]
    AND["[[android/README|Hoshino Android]]"]

    MOC --> TASKS
    MOC --> ARCH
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
        BE --> B_CMD["[[Hoshino-Backend/commands/README|Commands (80)]]"]
        BE --> B_UTIL["[[Hoshino-Backend/utils/README|Utilities]]"]
    end

    subgraph Frontend Subsystems
        FE --> F_APP["[[Hoshino-Frontend/App|App.tsx]]"]
        FE --> F_MAIN["[[Hoshino-Frontend/main|main.tsx]]"]
        FE --> F_TYP["[[Hoshino-Frontend/types|types.ts]]"]
        FE --> F_PAGE["[[Hoshino-Frontend/pages/README|Pages]]"]
        FE --> F_SRV["[[Hoshino-Frontend/services/README|Services]]"]
        FE --> F_COMP["[[Hoshino-Frontend/components/README|Components (41)]]"]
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
| `docs/tasks/` | [[tasks/README\|tasks/README]] | [tasks/](./tasks/) | Stage-based task folders (`pending/`, `in-progress/`, `solved/`) with per-task blueprints |
| `docs/architecture/` | [[architecture/README\|architecture/README]] | [architecture/](./architecture/) | Cross-cutting system blueprints (Self-Hosted Analytics, FigCraft MCP tooling) |
| `Hoshino-Backend/src/index.ts` | [[Hoshino-Backend/index\|index.ts]] | [index.ts](../Hoshino-Backend/src/index.ts) | Elysia HTTP server boot, analytics/crashlytics hooks & shutdown flush |
| `Hoshino-Backend/src/types/` | [[Hoshino-Backend/types/README\|types/README]] | [types/](../Hoshino-Backend/src/types/) | Core `ICommand`, `CommandContext`, `MessageKind` & `ParsedQuotedMessage` contracts |
| `Hoshino-Backend/src/modules/baileys/` | [[Hoshino-Backend/modules/baileys/README\|modules/baileys/README]] | [modules/baileys/](../Hoshino-Backend/src/modules/baileys/) | Multi-tenant WhatsApp socket manager, PostgreSQL auth, handlers & parsers |
| `Hoshino-Backend/src/services/` | [[Hoshino-Backend/services/README\|services/README]] | [services/](../Hoshino-Backend/src/services/) | `CommandLoader`, `ContextBuilder`, `WSManager`, DB Maintenance, Crashlytics & Analytics |
| `Hoshino-Backend/src/repositories/` | [[Hoshino-Backend/repositories/README\|repositories/README]] | [repositories/](../Hoshino-Backend/src/repositories/) | PostgreSQL persistence (agents, commands, messages, gacha/BA, momo, DB health, migration) |
| `Hoshino-Backend/src/routes/` | [[Hoshino-Backend/routes/README\|routes/README]] | [routes/](../Hoshino-Backend/src/routes/) | Elysia REST & WebSocket routers (`/agents`, `/messages`, `/database`, `/crashlytics`, `/analytics`) |
| `Hoshino-Backend/src/commands/` | [[Hoshino-Backend/commands/README\|commands/README]] | [commands/](../Hoshino-Backend/src/commands/) | All 80 single-responsibility commands (`bluearchive`, `group`, `utility`, `downloaders`, `owner`, `waifuImages`) |
| `Hoshino-Backend/src/utils/` | [[Hoshino-Backend/utils/README\|utils/README]] | [utils/](../Hoshino-Backend/src/utils/) | SQL pool, Crashlytics-hooked logger, Gemini AI, SchaleDB, MomoTalk, media & scrapers |
| `Hoshino-Frontend/src/` | [[Hoshino-Frontend/README\|Hoshino-Frontend/README]] | [Hoshino-Frontend/src/](../Hoshino-Frontend/src/) | Entrypoint (`main.tsx`), Router (`App.tsx`), `types.ts`, 4 pages, 3 services & 41 components |
| `android/` | [[android/README\|android/README]] | [android/](../android/) | Kotlin + Jetpack Compose self-hosted Hoshino Android container shell, `ForegroundService`, process supervisor & WebView bridge |
| `.agents/rules/` | Workspace AI Rules | [rules/](../.agents/rules/) | Project stack ([project-architecture-rule.md](../.agents/rules/project-architecture-rule.md)), Ask mode ([ask-mode-rule.md](../.agents/rules/ask-mode-rule.md)), Baileys MCP ([baileys-mcp-rule.md](../.agents/rules/baileys-mcp-rule.md)), FigCraft MCP ([figcraft-rule.md](../.agents/rules/figcraft-rule.md)), English, Memory & Task rules |
| `.agents/skills/ask/` | `/ask` Q&A Skill | [SKILL.md](../.agents/skills/ask/SKILL.md) | Read-only project & code Q&A workflow without file edits or execution |
| `.agents/skills/figcraft-design/` | `figcraft-design` Skill | [SKILL.md](../.agents/skills/figcraft-design/SKILL.md) | FigCraft `v0.18.1` UI prototyping, native vector icons, Hoshino tokens & visual verification |
| `.agents/skills/path-resolver/` | `path-resolver` Skill | [SKILL.md](../.agents/skills/path-resolver/SKILL.md) | Relative link resolver & vault integrity auditor (`--resolve`, `--link`, `--audit`) |
| `.github/workflows/` | CI/CD Automation | [workflows/](../.github/workflows/) | GitHub Actions (`ci.yml`, `deploy.yml`, `sync-private.yml`) |

---

## ⚡ AI Agent & Vault Conventions
1. **Memory First**: Check the corresponding `README.md` MOC and module notes inside `docs/` before scanning raw `.ts`/`.tsx` files.
2. **Continuous 1:1 Sync**: Every `.ts`/`.tsx` file created, refactored, or deleted in `Hoshino-Backend/src/` or `Hoshino-Frontend/src/` must stay synchronized 1:1 with its mirrored `docs/` note and folder MOC.
3. **Dual Linking Standard**:
   - **Note-to-Note (Obsidian Graph)**: Always use vault-root wikilinks `[[Subfolder/NoteName|Label]]` without `./`, `../`, `docs/`, or enclosing backticks (matching `docs/.obsidian/app.json`).
   - **Note-to-Source (IDE Code Jump)**: Always include relative local Markdown links (`[file.ts](../../.../Hoshino-Backend/src/...)`) — never hardcoded `C:/` or `file:///` paths. Use [resolve-path.ts](../.agents/skills/path-resolver/scripts/resolve-path.ts) (`--link` / `--audit`) to compute and validate links.
4. **Language Rule**: All code, comments, and documentation in `docs/` must strictly be written in English.
5. **Task Tracking**: Record all active (`⏳ pending/`, `🔄 in-progress/`) and awaiting-verification (`✅ solved/`) task files inside [[tasks/README|Task Tracker Hub (`docs/tasks/`)]], and prune solved task files once confirmed running cleanly.
6. **Zero External `brain/` Artifacts**: All plans, cross-cutting architecture blueprints (`docs/architecture/`), and verification summaries belong inside `docs/` — never write project artifacts into Antigravity's external `<appDataDir>/brain/` folder.
