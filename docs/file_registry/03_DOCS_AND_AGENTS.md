---
tags: [registry, docs, agents, rules, skills, hoshino]
aliases: [Docs and Agents File Registry]
updated: 2026-12-08
---

# Registry 03 — Documentation Hubs & `.agents/` Customizations

> **Parent Registry**: [[FILE_REGISTRY|Master File Registry]] · **Vault Root**: [[README|Internal Memory Hub]]

---

## 1. Documentation Hubs (`docs/`)
- [[README|docs/README.md]] — Root Obsidian Map of Content (MOC).
- [[MEMORY|docs/MEMORY.md]] — Active baseline, roadblocks & [[memory/01_SYSTEM_ARCHITECTURE_AND_FEATURES|01]] / [[memory/02_TOOLCHAIN_CI_AND_GOTCHAS|02]] memory logs.
- [[URGENT_TASKS|docs/URGENT_TASKS.md]] — Auto-cleared active urgent hotfix queue.
- [[tasks/README|docs/tasks/README.md]] — Stage-based feature tracker (`pending/`, `in-progress/`, `solved/`).
- [[architecture/README|docs/architecture/README.md]] — Cross-cutting blueprints (`analytics`, `figcraft-mcp`).
- [[FILE_REGISTRY|docs/FILE_REGISTRY.md]] — Master inventory (`01`..`03`).
- [[codebase/INDEX|docs/codebase/INDEX.md]] — Auto-generated 1:1 symbol & `#Lstart-Lend` index.

---

## 2. MCP Config & Workspace Rules (`.agents/`)
- [mcp_config.json](../../.agents/mcp_config.json) — `baileys` (`https://baileys.wiki/mcp`) and `figcraft` (`figcraft-cli.exe mcp`).

| Rule File | Trigger | Scope |
| :--- | :--- | :--- |
| [project-architecture-rule.md](../../.agents/rules/project-architecture-rule.md) | `always_on` | Stack, Bun/TS/Biome/Oxlint/Android conventions & verification checklist |
| [internal-docs-memory.md](../../.agents/rules/internal-docs-memory.md) | `always_on` | Workspace-only Obsidian memory vault & zero external `brain/` rule |
| [language-rule.md](../../.agents/rules/language-rule.md) | `always_on` | Strict English for code, comments, commits & docs |
| [ask-mode-rule.md](../../.agents/rules/ask-mode-rule.md) | `always_on` | Read-only `/ask` guardrails |
| [task-tracking-rule.md](../../.agents/rules/task-tracking-rule.md) | `always_on` | Per-task lifecycle (`pending/` -> `in-progress/` -> `solved/` -> archive & prune) |
| [urgent-tasks-rule.md](../../.agents/rules/urgent-tasks-rule.md) | `always_on` | Auto-clear urgent queue policy (`docs/URGENT_TASKS.md`) |
| [code-modularization-rule.md](../../.agents/rules/code-modularization-rule.md) | `always_on` | ~800-line soft ceiling & decomposition patterns |
| [code-search-and-comments-rule.md](../../.agents/rules/code-search-and-comments-rule.md) | `always_on` | Locate-before-reading discipline, JSDoc/KDoc & `docs/codebase/` sync |
| [scratch-files-rule.md](../../.agents/rules/scratch-files-rule.md) | `always_on` | Ephemeral scratch hygiene (`Hoshino-Backend/scratch/` or `os.tmpdir()`) |
| [skill-auto-selection-rule.md](../../.agents/rules/skill-auto-selection-rule.md) | `always_on` | Automatic skill dispatch matrix |
| [baileys-mcp-rule.md](../../.agents/rules/baileys-mcp-rule.md) | `model_decision` | Baileys MCP tools, virtual MDX paths & v7.0.1 production guardrails |
| [figcraft-rule.md](../../.agents/rules/figcraft-rule.md) | `model_decision` | FigCraft native MCP tools, live collab & Hoshino design tokens |
| [android-container-rule.md](../../.agents/rules/android-container-rule.md) | `model_decision` | Android Kotlin/Compose container rules & host verification protocol |

---

## 3. Workspace Skills (`.agents/skills/`, `11` Skills)
- [ask/SKILL.md](../../.agents/skills/ask/SKILL.md) — Read-only Q&A mode (`/ask`)
- [code-search/SKILL.md](../../.agents/skills/code-search/SKILL.md) + [search-code.ts](../../.agents/skills/code-search/scripts/search-code.ts) — TF-IDF vector search & `docs/codebase/` mirror sync
- [path-resolver/SKILL.md](../../.agents/skills/path-resolver/SKILL.md) + [resolve-path.ts](../../.agents/skills/path-resolver/scripts/resolve-path.ts) — Deterministic link/anchor resolver & workspace auditor
- [project-memory/SKILL.md](../../.agents/skills/project-memory/SKILL.md) — 3-step RAG retrieval & anti-drift verification
- [urgent-tasks/SKILL.md](../../.agents/skills/urgent-tasks/SKILL.md) — `docs/URGENT_TASKS.md` queue manager
- [commit/SKILL.md](../../.agents/skills/commit/SKILL.md) — Guided Conventional Commit workflow (`/commit`)
- [skill-router/SKILL.md](../../.agents/skills/skill-router/SKILL.md) — Multi-domain pipeline sequencer
- [hoshino-backend/SKILL.md](../../.agents/skills/hoshino-backend/SKILL.md) — Bun, ElysiaJS, Baileys v7, PostgreSQL & `bun test`
- [hoshino-frontend/SKILL.md](../../.agents/skills/hoshino-frontend/SKILL.md) — React 19, Vite 8, CSS tokens & Oxlint
- [android-container/SKILL.md](../../.agents/skills/android-container/SKILL.md) — Kotlin, Jetpack Compose & WebView bridge
- [figcraft-design/SKILL.md](../../.agents/skills/figcraft-design/SKILL.md) + [start_figcraft_with_mcp.ps1](../../.agents/skills/figcraft-design/scripts/start_figcraft_with_mcp.ps1) — FigCraft UI prototyping
