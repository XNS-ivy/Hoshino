# HOSHINO — Agent Operational Directives

All agents operating in the **Hoshino** repository (`Hoshino-Backend/`, `Hoshino-Frontend/`, `android/`, `docs/`) must follow these top-level invariants. Detailed specifications live under [`docs/README.md`](./docs/README.md) and [`.agents/rules/`](./.agents/rules/project-architecture-rule.md).

---

## 1. Single Source of Truth (`docs/`)
Inspect the relevant Obsidian Vault hub before reading broad source trees or editing code:
* **Master Memory Hub (MOC):** [`docs/README.md`](./docs/README.md) *(1:1 mirrored notes across Backend, Frontend `src/` modules & Android)*
* **Project Memory & Gotchas:** [`docs/MEMORY.md`](./docs/MEMORY.md) -> `./docs/memory/` (`01`..`02`)
* **Active Urgent Queue:** [`docs/URGENT_TASKS.md`](./docs/URGENT_TASKS.md) *(ad-hoc urgent hotfixes; auto-cleared upon completion; mandatory read on every `/ask`)*
* **Task Lifecycle Tracker:** [`docs/tasks/README.md`](./docs/tasks/README.md) *(`pending/`, `in-progress/`, `solved/` per-task blueprints)*
* **Architecture Blueprints:** [`docs/architecture/README.md`](./docs/architecture/README.md) *(Analytics, FigCraft MCP, cross-cutting designs)*
* **File & Config Registry:** [`docs/FILE_REGISTRY.md`](./docs/FILE_REGISTRY.md) -> `./docs/file_registry/` (`01`..`03`)
* **Auto-Generated Codebase Symbol Index:** [`docs/codebase/INDEX.md`](./docs/codebase/INDEX.md) *(line-anchored `#Lstart-Lend` mirror + TF-IDF search via `code-search`)*

---

## 2. Core Invariants (Zero-Tolerance)
1. **Workspace-Only Memory (Zero External `brain/` Artifacts):** NEVER store plans, walkthroughs, reports, or persistent notes in Antigravity's external `<appDataDir>/brain/` directory. All persistent docs live in `docs/`; ephemeral scripts live in `Hoshino-Backend/scratch/` (gitignored) or `os.tmpdir()` and must be deleted before finishing.
2. **Strict English Code & Docs:** All identifiers, types, JSDoc/KDoc comments, logs, commits, `.agents/` customizations, and `docs/` markdown MUST be written in English (conversational replies may match the user's language).
3. **Bun + TypeScript + Native SQL Standards:** Use **Bun** exclusively (never `npm`/`yarn`/`pnpm`). Keep `verbatimModuleSyntax: true` (`import type`), Backend Biome rules (tabs, double quotes, `semicolons: "asNeeded"`, `strict: true`, `noUncheckedIndexedAccess: true`), Frontend Oxlint rules (`react/rules-of-hooks`, `react/only-export-components`, vanilla CSS tokens in `Hoshino-Frontend/src/index.css` without Tailwind), and **1 Command Purpose = 1 File** under `Hoshino-Backend/src/commands/`.
4. **Repository-Only SQL & Production Safety:** Keep all PostgreSQL queries inside `Hoshino-Backend/src/repositories/` using parameterized Bun ``sql`...` `` templates across `auth.*` and `public.*`. Respect `networkGuard` SSRF limits, log redaction, and `baileys ^7.0.1` production guardrails.
5. **Modular Codebase Hygiene:** Keep new/refactored `.ts`, `.tsx`, and `.kt` modules cleanly decomposed (`<= ~800` lines soft target) per [`.agents/rules/code-modularization-rule.md`](./.agents/rules/code-modularization-rule.md), and never modify `deprecated/`.
6. **Obsidian Dual-Linking Discipline:** Inside `docs/`, use vault-root wikilinks `[[Subfolder/Note|Label]]` (no `./`, no `docs/` prefix) for note-to-note links, and relative Markdown links for source/config jumps (never `C:/` or `file:///`).

---

## 3. Automatic Skill Dispatch
When a request matches a domain in [`.agents/rules/skill-auto-selection-rule.md`](./.agents/rules/skill-auto-selection-rule.md), read that skill's `SKILL.md` under `.agents/skills/` immediately and execute end-to-end:
* **Vectorized Code Search (`docs/codebase/`):** [`code-search`](./.agents/skills/code-search/SKILL.md)
* **Relative & Obsidian Link Resolution / Audit:** [`path-resolver`](./.agents/skills/path-resolver/SKILL.md)
* **RAG Memory & Anti-Drift Sync:** [`project-memory`](./.agents/skills/project-memory/SKILL.md)
* **Backend (Bun, ElysiaJS, Baileys v7, PostgreSQL):** [`hoshino-backend`](./.agents/skills/hoshino-backend/SKILL.md)
* **Frontend (React 19, Vite 8, CSS Tokens):** [`hoshino-frontend`](./.agents/skills/hoshino-frontend/SKILL.md)
* **Android Self-Hosted Container (Kotlin, Compose):** [`android-container`](./.agents/skills/android-container/SKILL.md)
* **FigCraft UI Design & Prototyping:** [`figcraft-design`](./.agents/skills/figcraft-design/SKILL.md)
* **Multi-Domain Orchestration:** [`skill-router`](./.agents/skills/skill-router/SKILL.md)
* **Urgent Queue / Git Commit / Read-Only Q&A:** [`urgent-tasks`](./.agents/skills/urgent-tasks/SKILL.md), [`commit`](./.agents/skills/commit/SKILL.md), [`ask`](./.agents/skills/ask/SKILL.md)

---

## 4. Mandatory Verification & Sync After Edits
1. **Backend (`Hoshino-Backend/`):** `bun run typecheck`, `bun run lint` (or `bunx biome lint .`), and `bun test`.
2. **Frontend (`Hoshino-Frontend/`):** `bun run typecheck`, `bun run lint`, and `bun run build`.
3. **Memory & Mirror Sync:** Update matching 1:1 `docs/` note(s), MOC `README.md`, `docs/tasks/` (or `docs/URGENT_TASKS.md`), `docs/memory/` (for architecture changes/gotchas/pruned tasks), and `docs/file_registry/` (for new/moved files).
4. **Index & Link Gate:** Run `bun run .agents/skills/code-search/scripts/search-code.ts --sync` and `bun run .agents/skills/path-resolver/scripts/resolve-path.ts --audit` (`0` broken links).
5. **Android Release Gate (`ota-v*` / `android-v*`) & SemVer:** Follow strict Semantic Versioning — **PATCH (`x.y.Z`)** for fixes to existing features, **MINOR (`x.Y.0`)** for new features, and **MAJOR (`X.0.0`)** for major codebase overhauls. Public Releases require zero critical crashes/blockers in core Android features (clean non-ICU `nodejs-mobile v18.20.4` boot, OTA A/B commit, `GET /api/system/version` `dbConnected: true`, no `E nodejs` errors via ADB); unverified builds must ship as `prerelease: true`. Minor non-breaking bugs may be deferred to patch updates per [`.agents/rules/android-container-rule.md`](./.agents/rules/android-container-rule.md).
