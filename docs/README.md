---
tags: [moc, root, internal-memory, hoshino]
aliases: [Hoshino Knowledge Base, Workspace Master Index]
updated: 2026-12-01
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
    TASKS["[[tasks|Task Tracker (Pending / Solved)]]"]
    BE["[[Hoshino-Backend/README|Hoshino Backend]]"]
    FE["[[Hoshino-Frontend/README|Hoshino Frontend]]"]

    MOC --> TASKS
    MOC --> BE
    MOC --> FE

    subgraph Backend Subsystems
        BE --> B_IDX["[[Hoshino-Backend/index|index.ts]]"]
        BE --> B_TYP["[[Hoshino-Backend/types/README|Command Types]]"]
        BE --> B_MOD["[[Hoshino-Backend/modules/baileys/README|Baileys Engine]]"]
        BE --> B_SRV["[[Hoshino-Backend/services/README|Services]]"]
        BE --> B_REPO["[[Hoshino-Backend/repositories/README|Repositories]]"]
        BE --> B_ROUTE["[[Hoshino-Backend/routes/README|API Routes]]"]
        BE --> B_CMD["[[Hoshino-Backend/commands/README|Commands (45)]]"]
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
```

---

## 📁 Mirrored Workspace Structure

| Source Path | Folder / Note MOC | Direct Source Link | Architectural Scope |
| :--- | :--- | :--- | :--- |
| `docs/tasks.md` | [[tasks\|Task Tracker]] | [tasks.md](./tasks.md) | Active, solved & pre-implementation architecture blueprints |
| `Hoshino-Backend/src/index.ts` | [[Hoshino-Backend/index\|index.ts]] | [index.ts](../Hoshino-Backend/src/index.ts) | Elysia HTTP server boot, analytics/crashlytics hooks & shutdown flush |
| `Hoshino-Backend/src/types/` | [[Hoshino-Backend/types/README\|types/README]] | [types/](../Hoshino-Backend/src/types/) | Core `ICommand`, `CommandContext`, `MessageKind` & `ParsedQuotedMessage` contracts |
| `Hoshino-Backend/src/modules/baileys/` | [[Hoshino-Backend/modules/baileys/README\|modules/baileys/README]] | [modules/baileys/](../Hoshino-Backend/src/modules/baileys/) | Multi-tenant WhatsApp socket manager, PostgreSQL auth, handlers & parsers |
| `Hoshino-Backend/src/services/` | [[Hoshino-Backend/services/README\|services/README]] | [services/](../Hoshino-Backend/src/services/) | `CommandLoader`, `ContextBuilder`, `WSManager`, DB Maintenance, Crashlytics & Analytics |
| `Hoshino-Backend/src/repositories/` | [[Hoshino-Backend/repositories/README\|repositories/README]] | [repositories/](../Hoshino-Backend/src/repositories/) | PostgreSQL persistence (agents, commands, messages, gacha/BA, momo, DB health, migration) |
| `Hoshino-Backend/src/routes/` | [[Hoshino-Backend/routes/README\|routes/README]] | [routes/](../Hoshino-Backend/src/routes/) | Elysia REST & WebSocket routers (`/agents`, `/messages`, `/database`, `/crashlytics`, `/analytics`) |
| `Hoshino-Backend/src/commands/` | [[Hoshino-Backend/commands/README\|commands/README]] | [commands/](../Hoshino-Backend/src/commands/) | All 45 single-responsibility commands (`bluearchive`, `group`, `utility`, `downloaders`, `owner`, `waifuImages`) |
| `Hoshino-Backend/src/utils/` | [[Hoshino-Backend/utils/README\|utils/README]] | [utils/](../Hoshino-Backend/src/utils/) | SQL pool, Crashlytics-hooked logger, Gemini AI, SchaleDB, MomoTalk, media & scrapers |
| `Hoshino-Frontend/src/` | [[Hoshino-Frontend/README\|Hoshino-Frontend/README]] | [Hoshino-Frontend/src/](../Hoshino-Frontend/src/) | Entrypoint (`main.tsx`), Router (`App.tsx`), `types.ts`, 4 pages, 3 services & 41 components |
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
5. **Task Tracking**: Record all active (`⏳ Pending`, `🔄 In Progress`) and solved (`✅ Solved`) tasks in [[tasks|Task Tracker (`docs/tasks.md`)]].
