---
tags: [registry, designs, ci-cd, config, hoshino]
aliases: [Designs CI and Configs File Registry]
updated: 2026-12-14
---

# Registry 02 — Designs, CI/CD Workflows & Root Configs

> **Parent Registry**: [[FILE_REGISTRY|Master File Registry]] · **Vault Root**: [[README|Internal Memory Hub]]

---

## 1. FigCraft UI Design Files (`designs/`)
- [designs/webui.figcraft](../../designs/webui.figcraft) — Web console mockup canvas (`Hoshino Tokens` `Dark`/`Light` modes + `Page 1` Sharp Landing Desktop & Mobile Dark/Light with Hoshino portrait & Blueprint VFX + `Page 2 — Core Pages`: 12 Desktop & Mobile Dark/Light screens covering `AgentListPage`, `AgentDetailPage`, and `NotFoundPage` aligned to Page 1 Sharp Parallelogram System & Blueprint VFX + `Page 3 — Analytics Page`: 20 Desktop (`1440x1024`) & Mobile (`390x1060`) Dark/Light screens covering all 5 tabs (`Overview`, `Realtime (30m)`, `Events & API`, `Users & BA`, `SDK & Keys`) aligned to Page 1 Sharp Parallelogram System & Blueprint VFX + `Page 4 — Modals & Console`: 24 Desktop (`1440x1024`) & Mobile (`390x1060`) Dark/Light screens covering `ChatConsoleModal`, `AgentSettingsModal` (8 tabs + sharp tactical switches), `CrashlyticsModal`, `DatabaseModal`, `CookiesModal`, and Agent Lifecycle modals `AuthModal`, `CreateAgentModal`, `MigrateAgentModal`, and `DeleteAgentModal` aligned to Page 1 Sharp Parallelogram System & Blueprint VFX + `▶ Prototype — Desktop` (opening page, `1440x1024`, 30 frames, `281` interactions) and `▶ Prototype — Mobile` (`iPhone 14` `390x844` vertical scroll, 30 frames, `282` interactions) with 24 Flow Starting Points across all 6 pages).
- [designs/android.figcraft](../../designs/android.figcraft) — Android container, Repo OTA A/B updater & On-Device Small LLM FigCraft mockup canvas (`Hoshino Tokens` `Dark`/`Light` modes copied from WebUI Sharp Parallelogram System + Blueprint VFX, `Page 1 — Android Screens` `2×8` 16-screen matrix covering `Container Runtime`, `Web Console Shell`, `Chat Unread Summarizer`, `Container Logs & Triage`, `Local Log Triage Sheet`, `Crashlytics Local Triage`, `OTA Repo & Local LLM Hub`, and `OTA Atomic Rollout & APK Gate` + `▶ Prototype — Android` opening page with 4 Flow Starting Points and `Shift+T` Dark/Light switching).
- [designs/hoshino-app-icon.vectorcraft](../../designs/hoshino-app-icon.vectorcraft) — VectorCraft `1024×1024` Hoshino Android adaptive icon master (dark obsidian + Sakura Pink glow background and vector-traced clipped Hoshino bust foreground medallion exported to `drawable-nodpi/` & `mipmap-*/` + WebUI PNG icons).
- [designs/hoshino-webui-icon.vectorcraft](../../designs/hoshino-webui-icon.vectorcraft) — VectorCraft `256×256` crisp Hoshino WebUI emblem master (triple-ring Sakura Pink Abydos Halo, `H` crest, and gold/cyan heterochromia glints exported to `Hoshino-Frontend/public/favicon.svg`).

---

## 2. GitHub Actions CI/CD (`.github/workflows/`)
- [ci.yml](../../.github/workflows/ci.yml) — Runs Backend (`typecheck` + `biome lint` with `YOUTUBE_DL_SKIP_DOWNLOAD="true"`) and Frontend (`typecheck` + `oxlint` + `vite build`) on `main`.
- [deploy.yml](../../.github/workflows/deploy.yml) — Self-hosted VPS runner deploy workflow (pulls `main`, runs authenticated `bun install`, builds frontend, reloads PM2).
- [sync-private.yml](../../.github/workflows/sync-private.yml) — Auto-merges `main` into `private`.
- [android-ci.yml](../../.github/workflows/android-ci.yml) — Runs Frontend build + Backend `build:android` OTA bundle dry-run, fetches/caches `nodejs-mobile v18.20.4` (`libnode.so`) & `ggml-org/llama.cpp`, and runs `gradle -p android testDebugUnitTest assembleDebug`.
- [release-android-ota.yml](../../.github/workflows/release-android-ota.yml) — Publishes `ota-v*` / `android-v*` GitHub Releases with SHA-256 verified `hoshino-ota-bundle.tar.gz`, `manifest.json`, and signed `hoshino-android-v*.apk` (`assembleRelease` using `ANDROID_KEYSTORE_*` GitHub Secrets).

---

## 3. Root Files & Legacy Documentation
- [README.md](../../README.md) — Public repository overview & setup guide.
- [AGENTS.md](../../AGENTS.md) — Top-level AI agent operational directives.
- [.gitignore](../../.gitignore) — Excludes `.agents/`, `.cache/`, `Hoshino-Backend/scratch/*`, `Hoshino-Backend/data/`, `.env*`, `*.jks`, `*.keystore`, `keystore.properties`, and Obsidian workspace state.
- [LICENSE](../../LICENSE) — MIT License.
- **Legacy Backend Overview (`Hoshino-Backend/docs/`, superseded by `docs/` vault)**:
  - [Hoshino-Backend/docs/architecture.md](../../Hoshino-Backend/docs/architecture.md)
  - [Hoshino-Backend/docs/code/README.md](../../Hoshino-Backend/docs/code/README.md)
  - [Hoshino-Backend/docs/features/commandflow.md](../../Hoshino-Backend/docs/features/commandflow.md)
  - [Hoshino-Backend/docs/features/connectionflow.md](../../Hoshino-Backend/docs/features/connectionflow.md)
- **Archived Legacy Codebase**: `deprecated/` *(read-only historical archive — never modify or treat as active code)*.
