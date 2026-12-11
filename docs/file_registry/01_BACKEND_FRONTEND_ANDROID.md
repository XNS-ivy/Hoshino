---
tags: [registry, backend, frontend, android, tests, hoshino]
aliases: [Backend Frontend Android File Registry]
updated: 2026-12-09
---

# Registry 01 — Backend, Frontend & Android Infrastructure

> **Parent Registry**: [[FILE_REGISTRY|Master File Registry]] · **Vault Root**: [[README|Internal Memory Hub]]

---

## 1. Hoshino-Backend (`Hoshino-Backend/`)
- **1:1 Source Mirror (`156` files)**: [[Hoshino-Backend/README|Hoshino Backend MOC]] · [[codebase/INDEX|Codebase Symbol Index]]
- **Runtime & Tooling Configs**:
  - [package.json](../../Hoshino-Backend/package.json) — Bun scripts (`dev`, `build`, `typecheck`, `lint`, `pm2:*`), `baileys 7.2.0`, `elysia ^1.4.30`, `typescript ^7.0.2`.
  - [tsconfig.json](../../Hoshino-Backend/tsconfig.json) — Strict ESNext TypeScript across `src/**/*` and `tests/**/*` with path aliases (`@services/*`, `@repositories/*`, `@modules/*`, `@routes/*`, `@utils/*`, `@customTypes/*`).
  - [biome.json](../../Hoshino-Backend/biome.json) — Tabs, double quotes, `semicolons: "asNeeded"`, organized imports.
  - [bunfig.toml](../../Hoshino-Backend/bunfig.toml) — Bun runtime configuration.
  - [ecosystem.config.cjs](../../Hoshino-Backend/ecosystem.config.cjs) — Primary PM2 process definition (`hoshino-backend` + `hoshino-frontend`).
  - [.env.example](../../Hoshino-Backend/.env.example) — Required environment variables template.
- **Automated Test Suite (`Hoshino-Backend/tests/`, `15` files)**:
  - [baileysRestartDurability.test.ts](../../Hoshino-Backend/tests/baileysRestartDurability.test.ts)
  - [commandMenuPanel.test.ts](../../Hoshino-Backend/tests/commandMenuPanel.test.ts)
  - [cookies.test.ts](../../Hoshino-Backend/tests/cookies.test.ts)
  - [creativeAiMedia.test.ts](../../Hoshino-Backend/tests/creativeAiMedia.test.ts)
  - [expressions.test.ts](../../Hoshino-Backend/tests/expressions.test.ts)
  - [groupModeration.test.ts](../../Hoshino-Backend/tests/groupModeration.test.ts)
  - [interactiveMessages.test.ts](../../Hoshino-Backend/tests/interactiveMessages.test.ts)
  - [productivityBroadcast.test.ts](../../Hoshino-Backend/tests/productivityBroadcast.test.ts)
  - [securityTelemetry.test.ts](../../Hoshino-Backend/tests/securityTelemetry.test.ts)
  - [socketAutomations.test.ts](../../Hoshino-Backend/tests/socketAutomations.test.ts)
  - [soundSticker.test.ts](../../Hoshino-Backend/tests/soundSticker.test.ts)
  - [stickerMediaLookup.test.ts](../../Hoshino-Backend/tests/stickerMediaLookup.test.ts)
  - [urgentCrashlyticsFixes.test.ts](../../Hoshino-Backend/tests/urgentCrashlyticsFixes.test.ts)
  - [webConsoleChat.test.ts](../../Hoshino-Backend/tests/webConsoleChat.test.ts)
  - [downloaderAlbums.test.ts](../../Hoshino-Backend/tests/downloaderAlbums.test.ts)

---

## 2. Hoshino-Frontend (`Hoshino-Frontend/`)
- **1:1 Source Mirror**: [[Hoshino-Frontend/README|Hoshino Frontend MOC]] · [[codebase/INDEX|Codebase Symbol Index]]
- **Build, Assets, Styles & Process Configs**:
  - [package.json](../../Hoshino-Frontend/package.json) — React `^19.2.8`, Vite `^8.4.1`, React Router `^7.18.2`, Oxlint `^1.75.0`, TypeScript `~7.0.2`.
  - [index.html](../../Hoshino-Frontend/index.html) — Pre-paint Dark/Light `data-theme` bootstrap script & console title.
  - [vite.config.ts](../../Hoshino-Frontend/vite.config.ts) — Port `3041`, `/api` + WebSocket proxy to `http://localhost:3040`.
  - [.oxlintrc.json](../../Hoshino-Frontend/.oxlintrc.json) — `react`, `typescript`, `oxc` lint plugins.
  - [tsconfig.json](../../Hoshino-Frontend/tsconfig.json), [tsconfig.app.json](../../Hoshino-Frontend/tsconfig.app.json), [tsconfig.node.json](../../Hoshino-Frontend/tsconfig.node.json).
  - [ecosystem.config.cjs](../../Hoshino-Frontend/ecosystem.config.cjs) — Standalone frontend PM2 config.
  - [index.css](../../Hoshino-Frontend/src/index.css) + [tokens.css](../../Hoshino-Frontend/src/styles/tokens.css), [base.css](../../Hoshino-Frontend/src/styles/base.css), [sharp.css](../../Hoshino-Frontend/src/styles/sharp.css), [analytics.css](../../Hoshino-Frontend/src/styles/analytics.css), [modals.css](../../Hoshino-Frontend/src/styles/modals.css) — Sharp Parallelogram System & Sakura Dark/Light tokens exported from `designs/webui.figcraft`.
  - [hoshino-portrait.png](../../Hoshino-Frontend/public/hoshino-portrait.png) — Takanashi Hoshino portrait asset exported from FigCraft (`@2x` PNG) for `LandingPage`.

---

## 3. Android Container (`android/`)
- **Mirror MOC**: [[android/README|Hoshino Android MOC]]
- **Gradle & Manifest**:
  - [settings.gradle.kts](../../android/settings.gradle.kts), [build.gradle.kts](../../android/build.gradle.kts), [gradle.properties](../../android/gradle.properties)
  - [app/build.gradle.kts](../../android/app/build.gradle.kts), [gradle/libs.versions.toml](../../android/gradle/libs.versions.toml), [AndroidManifest.xml](../../android/app/src/main/AndroidManifest.xml)
  - [ContainerConfigTest.kt](../../android/app/src/test/java/com/xnsivy/hoshino/container/ContainerConfigTest.kt)
