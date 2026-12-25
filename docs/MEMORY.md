---
tags: [memory, hub, baseline, hoshino]
aliases: [Project Memory, Hoshino Memory Baseline]
updated: 2026-12-25
---

# Hoshino — Project Memory & Active Engineering Baseline

> [!NOTE]
> Persistent cross-session memory hub for **Hoshino**. Architectural decisions, verified milestones, dependency quirks, and operational gotchas live permanently under `docs/memory/` so pruning verified tasks from `docs/tasks/solved/` never loses institutional knowledge.
> **Parent Hub**: [[README|Internal Memory Hub]] · **Urgent Queue**: [[URGENT_TASKS|Urgent Tasks]] · **Tasks**: [[tasks/README|Task Tracker]] · **Registry**: [[FILE_REGISTRY|File Registry]]

---

## 1. Active Stack Baseline
- **Runtime & Tooling**: Bun + TypeScript (`^7.1.2` Backend / `~7.1.2` Frontend, `verbatimModuleSyntax: true`), PostgreSQL via native `Bun.SQL`, PM2 (`ecosystem.config.cjs`).
- **Hoshino-Backend (Port `3040`)**: ElysiaJS (`^1.4.34`), Baileys (`7.3.0`), Biome (`2.6.12`), `159` source modules (`94` single-responsibility commands across 6 categories), `19` test suites (`bun test`: `116` tests).
- **Hoshino-Frontend (Port `3041`)**: React 19 (`^19.2.8`), Vite 8 (`^8.4.6`), React Router v7 (`^7.18.8`), Oxlint (`^1.99.0`), `53` source modules, custom vanilla dark-glassmorphism CSS tokens ([index.css](../Hoshino-Frontend/src/index.css), no Tailwind).
- **Android Container (`android/`)**: Kotlin `2.1.0`, AGP `8.7.2`, Jetpack Compose BOM `2025.04.00`, `compileSdk 35`, `minSdk 26`, `com.xnsivy.hoshino` (`LOCAL_CONTAINER` + `REMOTE_HOST` modes).

---

## 2. Active Roadblocks & Operational Guardrails
- **Baileys `7.3.0` Poll Vote Hook**: `process-message.js` now decrypts `pollVote` natively inside `processMessageAddon()`; keep `handleIncomingPollVote` in [[Hoshino-Backend/modules/baileys/handlers/message.handler|message.handler.ts]] as the deduplicated fallback (`consumeHandledPollVote`).
- **Baileys `7.3.0` Android Node 18 Note**: `baileys@7.3.0` adds `engine-requirements.js` (`preinstall`) enforcing Node.js `20+` (or Bun `1.4.4+`); verify Android `nodejs-mobile v18.20.4` bundle compatibility before shipping an OTA release.
- **Sound Stickers Field `134`**: `WAProto.proto` highest `Message` field remains `114`; verify before upgrading past Baileys `7.0.2` (notably `7.1.x` `protococktail` changes) so [[Hoshino-Backend/modules/baileys/utils/soundSticker|soundSticker.ts]] remains intact.
- **CI/CD `yt-dlp` Rate Limit**: Keep `YOUTUBE_DL_SKIP_DOWNLOAD="true"` in CI ([ci.yml](../.github/workflows/ci.yml)) and scoped `GITHUB_TOKEN` on VPS `bun install` in CD ([deploy.yml](../.github/workflows/deploy.yml)).
- **Android Build Host Status**: Android Studio (`C:\Program Files\Android\Android Studio`), JDK 17 (`JAVA_HOME`), `android-35`, `build-tools 34/35/36`, `cmake 3.22.1`, and `platform-tools` are installed locally (`ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk`); full native APK releases (`libnode.so` + `llama.cpp`) continue to run cleanly in GitHub Actions ([release-android-ota.yml](../.github/workflows/release-android-ota.yml)).
- **Modularization Backlog**: `18` legacy source files currently exceed 800 lines (tracked in [[memory/02_TOOLCHAIN_CI_AND_GOTCHAS|Toolchain, CI & Gotchas]]); split incrementally when editing those domains.

---

## 3. Modular Memory Logs (`docs/memory/`)

| Module | Scope | Note |
| :--- | :--- | :--- |
| **System Architecture & Features** | Core multi-tenant platform milestones (`TASK-001`..`TASK-021`), DB schemas, Blue Archive, AI, Cookies, Crashlytics & Analytics | [[memory/01_SYSTEM_ARCHITECTURE_AND_FEATURES\|01_SYSTEM_ARCHITECTURE_AND_FEATURES]] |
| **Toolchain, CI & Gotchas** | Dependency versions, Baileys v7 quirks, CI/CD `yt-dlp` fixes, agent rules/skills upgrades, large-file refactor watch list | [[memory/02_TOOLCHAIN_CI_AND_GOTCHAS\|02_TOOLCHAIN_CI_AND_GOTCHAS]] |
