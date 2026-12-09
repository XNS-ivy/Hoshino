---
tags: [memory, architecture, milestones, hoshino]
aliases: [System Architecture and Features Memory]
updated: 2026-12-09
---

# System Architecture & Verified Feature Memory (`01`)

> **Parent Hub**: [[MEMORY|Project Memory]] · **Vault Root**: [[README|Internal Memory Hub]] · **Tasks**: [[tasks/README|Task Tracker]]

Permanent architectural summary consolidating verified milestones so future pruning of `docs/tasks/solved/` preserves all design context.

---

## 1. Core Platform Architecture
- **Multi-Tenant WhatsApp Engine**: Isolated per-agent Baileys `^7.0.1` sessions backed by PostgreSQL `auth.*` (`auth.credentials`, `auth.keys`, `auth.runtime_metadata`) and `public.*` tables via native `Bun.SQL` in [[Hoshino-Backend/utils/db|db.ts]].
- **Bidirectional LID / Phone Identity**: Resolves and synchronizes WhatsApp `@lid` and `@s.whatsapp.net` across owners, admins, blacklists, autodeletes, and Blue Archive profiles.
- **93 Single-Responsibility Commands**: Auto-discovered by [[Hoshino-Backend/services/commandLoader|commandLoader.ts]] across `bluearchive/` (15), `downloaders/` (7), `group/` (32), `owner/` (7), `utility/` (30), and `waifuImages/` (2) with sliding-window anti-spam cooldowns, global/group command matrices, and lazy context resolution ([[Hoshino-Backend/services/contextBuilder|contextBuilder.ts]]). Also supports interactive button/list/native-flow command dispatch (`getInteractiveResponse()`, probed via `.btntest`), per-agent **Interactive Buttons vs Legacy Text** toggling (with sync error AND async NACK `WAMessageStatus.ERROR` auto-fallback via [[Hoshino-Backend/modules/baileys/utils/commandMenuPanel|commandMenuPanel.ts]]), **Hybrid Clean-Panel** anti-clutter mode (auto-deleting superseded bot `<biz>` panels + in-place `MESSAGE_EDIT` on Legacy plain text `< 14m`), `.buttonmode` owner control, and auto-saving Web Console switches (`GeneralSettingsTab.tsx`).
- **Web Console & Real-Time Chat Sync**: Live WebSocket chat console ([[Hoshino-Frontend/components/ChatConsoleModal|ChatConsoleModal.tsx]]) supporting 9 payload types, quoted replies, reactions/edits/deletes/pins, thread actions, 8-tab per-agent configuration, database monitor & atomic cross-agent migration, and dynamic downloader cookies CRUD ([[Hoshino-Frontend/components/modals/CookiesModal|CookiesModal.tsx]]).
- **Android Container Shell**: Kotlin + Jetpack Compose app under [[android/README|android/]] providing `LOCAL_CONTAINER` sandbox orchestration (`HoshinoContainerManager`, `HoshinoContainerService`) and `REMOTE_HOST` WebView integration via `window.HoshinoAndroid` ([[android/bridge/HoshinoWebBridge|HoshinoWebBridge]]).

---

## 2. Consolidated Feature Milestones (`TASK-001` .. `TASK-021`)
- **Self-Hosted Analytics & Crashlytics (`TASK-001`, `TASK-013`)**: PostgreSQL-backed Firebase-style analytics (`analytics_apps`, `analytics_events`, `analytics_users`) with 30m DebugView, DAU/WAU/MAU, 7-day cohort retention, 7x24 heatmap, P95 command latency, Measurement Protocol API + SDK, and SHA-256 deduplicated Crashlytics across `backend`, `frontend`, `http`, `socket`, and `command` platforms with SSRF protection ([[Hoshino-Backend/utils/networkGuard|networkGuard.ts]]) and token/JID log redaction.
- **Obsidian Vault & Workspace-Only Memory (`TASK-002`, `TASK-003`, `TASK-006`, `TASK-007`)**: Full 1:1 mirrored Obsidian vault (`154/154` Backend, `52/52` Frontend, Android MOC), zero external `brain/` artifacts, deterministic `path-resolver` link auditor, and workspace-scoped rules/skills.
- **WhatsApp Messaging, Moderation & Automation (`TASK-005`, `TASK-008`, `TASK-009`, `TASK-010`, `TASK-011`, `TASK-012`, `TASK-015`)**: Native WhatsApp Sound Stickers (`field 134`), group moderation (`Anti-Link`, `Anti-Toxic`; ViewOnce commands retired in `TASK-032` due to WhatsApp server-side `view_once_unavailable_fanout`), native polls/events/albums/pins, media/sticker conversion ecosystem, Anti-Call / Auto-Status / Story automation, persistent reminders ([[Hoshino-Backend/services/reminderScheduler|reminderScheduler.ts]]), AFK, group notes, and safe rate-limited broadcasts.
- **Multimodal AI, Student Expressions & Dynamic Cookies (`TASK-014`, `TASK-016`, `TASK-019`, `TASK-020`)**: Multimodal Google Gemini `.ai` and `.hoshino` persona with fallback model rotation & failure cooldown, Kivotos student expression sprites ([[Hoshino-Backend/utils/expressions|expressions.ts]]) integrated across AI, MomoTalk, `.hoshinoemote`, and `.qc`, Instagram/Threads video detection hardening, and hot-loaded `cookies/*-cookie.txt` CRUD (`/api/cookies`) feeding all `yt-dlp` downloaders via `withYtdlpCookies()`.
- **Dependency Upgrades & CI/CD Hardening (`TASK-017`, `TASK-018`, `TASK-021`)**: Upgraded to `baileys ^7.0.1`, `typescript 7.0.2`, `vite 8.4.1`, `biome 2.6.10`, `oxlint 1.75.0`, and eliminated GitHub API rate-limit failures during `youtube-dl-exec` postinstall in CI/CD.
- **Sakura Sharp Parallelogram Web Console Redesign (`TASK-025` .. `TASK-030`)**: Synchronized `webui.figcraft` Pages 1–4 + runnable prototypes and rebuilt `Hoshino-Frontend/` onto the Dark/Light `[data-theme]` token system (`tokens.css`, `base.css`, `sharp.css`, `analytics.css`, `modals.css`), external `hoshino.theme` store (`Shift+T` shortcut with editable-input guard), `src/components/ui/` primitives (`BlueprintBackground`, `SharpButton` unclipped `.sharp-focus-wrap`, `ModalShell` z-index + `Escape` stack via `modalStack.ts`), `LandingPage` (`/`), `/console` route split, modular hooks/panels (`useAgentSettingsData`, `SenseiGrantPanel`, `SenseiDetailModal`, `CrashlyticsIssueDetail`, `DatabaseRetentionPanel`, `MigrationSummaryCard`, `InGroupCommandRow`, `ChatAttachmentPanel`), and `0`-warning Oxlint + `reduced-motion` accessibility compliance.
