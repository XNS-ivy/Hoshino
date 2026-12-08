---
tags: [registry, designs, ci-cd, config, hoshino]
aliases: [Designs CI and Configs File Registry]
updated: 2026-12-08
---

# Registry 02 — Designs, CI/CD Workflows & Root Configs

> **Parent Registry**: [[FILE_REGISTRY|Master File Registry]] · **Vault Root**: [[README|Internal Memory Hub]]

---

## 1. FigCraft UI Design Files (`designs/`)
- [designs/webui.figcraft](../../designs/webui.figcraft) — Web console FigCraft mockup canvas.
- [designs/android.figcraft](../../designs/android.figcraft) — Android container Compose UI FigCraft mockup canvas.

---

## 2. GitHub Actions CI/CD (`.github/workflows/`)
- [ci.yml](../../.github/workflows/ci.yml) — Runs Backend (`typecheck` + `biome lint` with `YOUTUBE_DL_SKIP_DOWNLOAD="true"`) and Frontend (`typecheck` + `oxlint` + `vite build`) on `main`.
- [deploy.yml](../../.github/workflows/deploy.yml) — Self-hosted VPS runner deploy workflow (pulls `main`, runs authenticated `bun install`, builds frontend, reloads PM2).
- [sync-private.yml](../../.github/workflows/sync-private.yml) — Auto-merges `main` into `private`.

---

## 3. Root Files & Legacy Documentation
- [README.md](../../README.md) — Public repository overview & setup guide.
- [AGENTS.md](../../AGENTS.md) — Top-level AI agent operational directives.
- [.gitignore](../../.gitignore) — Excludes `.agents/`, `.cache/`, `Hoshino-Backend/scratch/*`, `Hoshino-Backend/data/`, `.env*`, and Obsidian workspace state.
- [LICENSE](../../LICENSE) — MIT License.
- **Legacy Backend Overview (`Hoshino-Backend/docs/`, superseded by `docs/` vault)**:
  - [Hoshino-Backend/docs/architecture.md](../../Hoshino-Backend/docs/architecture.md)
  - [Hoshino-Backend/docs/code/README.md](../../Hoshino-Backend/docs/code/README.md)
  - [Hoshino-Backend/docs/features/commandflow.md](../../Hoshino-Backend/docs/features/commandflow.md)
  - [Hoshino-Backend/docs/features/connectionflow.md](../../Hoshino-Backend/docs/features/connectionflow.md)
- **Archived Legacy Codebase**: `deprecated/` *(read-only historical archive — never modify or treat as active code)*.
