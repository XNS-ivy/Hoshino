---
tags: [registry, backend, frontend, android, tests, hoshino]
aliases: [Backend Frontend Android File Registry]
updated: 2026-12-08
---

# Registry 01 — Backend, Frontend & Android Infrastructure

> **Parent Registry**: [[FILE_REGISTRY|Master File Registry]] · **Vault Root**: [[README|Internal Memory Hub]]

---

## 1. Hoshino-Backend (`Hoshino-Backend/`)
- **1:1 Source Mirror (`156` files)**: [[Hoshino-Backend/README|Hoshino Backend MOC]] · [[codebase/INDEX|Codebase Symbol Index]]
- **Runtime & Tooling Configs**:
  - [package.json](../../Hoshino-Backend/package.json) — Bun scripts (`dev`, `build`, `typecheck`, `lint`, `pm2:*`), `baileys ^7.0.1`, `elysia ^1.4.30`, `typescript ^7.0.2`.
  - [tsconfig.json](../../Hoshino-Backend/tsconfig.json) — Strict ESNext TypeScript with path aliases (`@services/*`, `@repositories/*`, `@modules/*`, `@routes/*`, `@utils/*`, `@customTypes/*`).
  - [biome.json](../../Hoshino-Backend/biome.json) — Tabs, double quotes, `semicolons: "asNeeded"`, organized imports.
  - [bunfig.toml](../../Hoshino-Backend/bunfig.toml) — Bun runtime configuration.
  - [ecosystem.config.cjs](../../Hoshino-Backend/ecosystem.config.cjs) — Primary PM2 process definition (`hoshino-backend` + `hoshino-frontend`).
  - [.env.example](../../Hoshino-Backend/.env.example) — Required environment variables template.
- **Automated Test Suite (`Hoshino-Backend/tests/`, `13` files)**:
  - [baileysRestartDurability.test.ts](../../Hoshino-Backend/tests/baileysRestartDurability.test.ts)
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

---

## 2. Hoshino-Frontend (`Hoshino-Frontend/`)
- **1:1 Source Mirror (`52` files)**: [[Hoshino-Frontend/README|Hoshino Frontend MOC]] · [[codebase/INDEX|Codebase Symbol Index]]
- **Build, Lint & Process Configs**:
  - [package.json](../../Hoshino-Frontend/package.json) — React `^19.2.8`, Vite `^8.4.1`, React Router `^7.18.2`, Oxlint `^1.75.0`, TypeScript `~7.0.2`.
  - [vite.config.ts](../../Hoshino-Frontend/vite.config.ts) — Port `3041`, `/api` + WebSocket proxy to `http://localhost:3040`.
  - [.oxlintrc.json](../../Hoshino-Frontend/.oxlintrc.json) — `react`, `typescript`, `oxc` lint plugins.
  - [tsconfig.json](../../Hoshino-Frontend/tsconfig.json), [tsconfig.app.json](../../Hoshino-Frontend/tsconfig.app.json), [tsconfig.node.json](../../Hoshino-Frontend/tsconfig.node.json).
  - [ecosystem.config.cjs](../../Hoshino-Frontend/ecosystem.config.cjs) — Standalone frontend PM2 config.
  - [index.css](../../Hoshino-Frontend/src/index.css) — Canonical dark-glassmorphism CSS variables & utility classes.

---

## 3. Android Container (`android/`)
- **Mirror MOC**: [[android/README|Hoshino Android MOC]]
- **Gradle & Manifest**:
  - [settings.gradle.kts](../../android/settings.gradle.kts), [build.gradle.kts](../../android/build.gradle.kts), [gradle.properties](../../android/gradle.properties)
  - [app/build.gradle.kts](../../android/app/build.gradle.kts), [gradle/libs.versions.toml](../../android/gradle/libs.versions.toml), [AndroidManifest.xml](../../android/app/src/main/AndroidManifest.xml)
  - [ContainerConfigTest.kt](../../android/app/src/test/java/com/xnsivy/hoshino/container/ContainerConfigTest.kt)
