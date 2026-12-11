---
tags: [registry, inventory, index, hoshino]
aliases: [File Registry, Workspace Asset and Config Registry]
updated: 2026-12-11
---

# Hoshino — Master File, Test, Design & Agent Registry

> [!NOTE]
> Canonical inventory covering non-`src` project files (`tests/`, `designs/`, `.github/workflows/`, PM2/build configs, `AGENTS.md`, `docs/`, and `.agents/`), complementing the 1:1 source code MOCs in [[README|Internal Memory Hub]] and auto-generated symbol index in [[codebase/INDEX|Codebase Symbol Index]].

---

## Registry Modules (`docs/file_registry/`)

| Module | Inventory Coverage | Note |
| :--- | :--- | :--- |
| **Backend, Frontend & Android** | Subsystem entrypoints, `Hoshino-Backend/tests/` (`15` test suites), package/tsconfig/linter/PM2 configs, Gradle & Android app entrypoints | [[file_registry/01_BACKEND_FRONTEND_ANDROID\|01_BACKEND_FRONTEND_ANDROID]] |
| **Designs, CI/CD & Legacy Docs** | `designs/*.figcraft`, `.github/workflows/*.yml`, root configs, `Hoshino-Backend/docs/` legacy overview | [[file_registry/02_DESIGNS_CI_AND_CONFIGS\|02_DESIGNS_CI_AND_CONFIGS]] |
| **Docs, Tasks & Agents** | `AGENTS.md`, `docs/` hubs & memory modules, `.agents/mcp_config.json`, `.agents/rules/` (`13`), `.agents/skills/` (`11`) | [[file_registry/03_DOCS_AND_AGENTS\|03_DOCS_AND_AGENTS]] |
