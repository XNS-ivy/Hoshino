---
tags: [memory, moc, tasks, tracker, roadmap, hoshino]
aliases: [Task Tracker, Hoshino Task Hub, Project Tasks]
updated: 2026-12-14
---

# 📋 Hoshino Workspace - Task Tracker Hub (`docs/tasks/`)

> [!NOTE]
> Central task ledger organizing feature plans and execution status across three folder stages (`pending/`, `in-progress/`, `solved/`), governed by [task-tracking-rule.md](../../.agents/rules/task-tracking-rule.md).
> **Lifecycle Rule**: Once you verify a `solved/` task is working cleanly in production/runtime, prune (delete) its task file from `solved/` and remove its entry here so the tracker stays lean while permanent code memory remains in `docs/Hoshino-Backend/`, `docs/Hoshino-Frontend/`, `docs/android/`, and `docs/architecture/`.

---

## 🧭 Navigation & Task Stages

```mermaid
flowchart LR
    P["[[tasks/pending/README|⏳ pending/]]"] --> I["[[tasks/in-progress/README|🔄 in-progress/]]"]
    I --> S["[[tasks/solved/README|✅ solved/]]"]
    S -->|"User Verified Running"| PRUNE["🗑️ Pruned (Deleted)"]
```

- **Root Vault**: [[README|Internal Memory Hub]] · **Blueprints**: [[architecture/README|Architecture Blueprints]]
- **Subfolder Indexes**:
  - [[tasks/pending/README|⏳ Pending (`docs/tasks/pending/`)]] — Queued tasks with Pre-Implementation Thinking & Architecture Plans awaiting execution.
  - [[tasks/in-progress/README|🔄 In Progress (`docs/tasks/in-progress/`)]] — Tasks actively being implemented.
  - [[tasks/solved/README|✅ Solved (`docs/tasks/solved/`)]] — Implemented & docs-synced tasks awaiting final user runtime verification.

---

## 📊 Active & Awaiting-Verification Ledger

### ⏳ Pending (`pending/`)
*(No pending tasks queued)*

### 🔄 In Progress (`in-progress/`)
*(No active in-progress tasks)*

### ✅ Solved — Awaiting User Verification (`solved/`)

| ID | Task File | Related Modules | Solved Date |
| :--- | :--- | :--- | :--- |
| `TASK-001` | [[tasks/solved/TASK-001-self-hosted-analytics\|Self-Hosted Hoshino Analytics]] | [[architecture/analytics\|Analytics Architecture]], [[Hoshino-Backend/services/analytics\|Analytics Service]], [[Hoshino-Backend/routes/analytics\|Analytics Routes]], [[Hoshino-Frontend/components/analytics/README\|Analytics UI]] | 2026-12-01 |
| `TASK-002` | [[tasks/solved/TASK-002-initial-docs-sync\|Initial Docs Vault Synchronization]] | [[README\|Memory Hub]], [[Hoshino-Backend/README\|Backend MOC]], [[Hoshino-Frontend/README\|Frontend MOC]] | 2026-12-01 |
| `TASK-003` | [[tasks/solved/TASK-003-obsidian-vault-overhaul\|Obsidian 1:1 Vault & Path Resolver Overhaul]] | [[README\|Memory Hub]], [[Hoshino-Backend/commands/README\|Commands MOC]], [[Hoshino-Frontend/components/README\|Components MOC]] | 2026-12-01 |
| `TASK-004` | [[tasks/solved/TASK-004-android-container-skeleton\|Hoshino Android Container Skeleton]] | [[android/README\|Hoshino Android]], [[android/container/README\|Container Runtime]], [[android/bridge/HoshinoWebBridge\|HoshinoWebBridge]], [[android/ui/README\|Compose UI]] | 2026-12-02 |
| `TASK-005` | [[tasks/solved/TASK-005-sound-stickers\|Native WhatsApp Sound Stickers]] | [[Hoshino-Backend/utils/sticker\|Sticker Engine]], [[Hoshino-Backend/modules/baileys/utils/soundSticker\|SoundSticker Codec]], [[Hoshino-Backend/modules/baileys/socket\|SocketManager]], [[Hoshino-Backend/commands/utility/soundsticker\|soundsticker Command]] | 2026-12-02 |
| `TASK-006` | [[tasks/solved/TASK-006-brain-artifact-extraction\|Extract Brain Artifacts to docs/architecture/]] | [[architecture/README\|Architecture Blueprints]], [[architecture/analytics\|Analytics Architecture]], [[architecture/figcraft-mcp\|FigCraft MCP Reference]] | 2026-12-02 |
| `TASK-007` | [[tasks/solved/TASK-007-workspace-only-rules-migration\|Workspace-Only Rules & Skills Migration]] | [[README\|Memory Hub]], [[architecture/README\|Architecture Blueprints]] | 2026-12-02 |
| `TASK-008` | [[tasks/solved/TASK-008-group-management-moderation\|WhatsApp Group Management & Auto-Moderation]] | [[Hoshino-Backend/commands/group/README\|Group Commands]], [[Hoshino-Backend/modules/baileys/utils/groupModeration\|Group Moderation]], [[Hoshino-Backend/repositories/command.repository\|Command Repository]], [[Hoshino-Frontend/components/settings/GroupSettingsTab\|GroupSettingsTab]] | 2026-12-02 |
| `TASK-009` | [[tasks/solved/TASK-009-native-interactive-messages\|Native & Interactive WhatsApp Messaging]] | [[Hoshino-Backend/modules/baileys/utils/interactiveMessages\|Interactive Helpers]], [[Hoshino-Backend/repositories/interactive.repository\|Interactive Repository]], [[Hoshino-Backend/commands/utility/README\|Utility Commands]], [[Hoshino-Frontend/components/chat/ChatMessageBubble\|ChatMessageBubble]] | 2026-12-02 |
| `TASK-010` | [[tasks/solved/TASK-010-sticker-media-lookup-ecosystem\|Complete Sticker, Video, Audio & Lookup Ecosystem]] | [[Hoshino-Backend/utils/media\|media.ts]], [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper\|Sticker & Lookup Helper]], [[Hoshino-Backend/commands/utility/README\|Utility Commands]], [[Hoshino-Backend/services/contextBuilder\|ContextBuilder]] | 2026-12-02 |
| `TASK-011` | [[tasks/solved/TASK-011-socket-privacy-status-automation\|Socket, Call, Privacy, Presence & Status Automation]] | [[Hoshino-Backend/modules/baileys/utils/socketAutomations\|Socket Automations]], [[Hoshino-Backend/modules/baileys/socket\|SocketManager]], [[Hoshino-Backend/commands/owner/README\|Owner Commands]], [[Hoshino-Frontend/components/settings/GeneralSettingsTab\|GeneralSettingsTab]] | 2026-12-02 |
| `TASK-012` | [[tasks/solved/TASK-012-web-console-chat-sync\|Web Console Chat Synchronization]] | [[Hoshino-Backend/routes/messages\|Messaging Routes]], [[Hoshino-Backend/modules/baileys/utils/chatConsoleHelper\|ChatConsoleHelper]], [[Hoshino-Frontend/components/ChatConsoleModal\|ChatConsoleModal]], [[Hoshino-Frontend/components/chat/README\|Chat UI]] | 2026-12-02 |
| `TASK-013` | [[tasks/solved/TASK-013-security-telemetry-fallback-hardening\|Security, Fallback & Crashlytics Hardening]] | [[Hoshino-Backend/utils/logger\|Logger]], [[Hoshino-Backend/utils/networkGuard\|NetworkGuard]], [[Hoshino-Backend/services/crashlytics\|Crashlytics]], [[Hoshino-Backend/index\|Server Entrypoint]], [[Hoshino-Frontend/pages/AgentDetailPage\|AgentDetailPage]] | 2026-12-02 |
| `TASK-014` | [[tasks/solved/TASK-014-ai-multimodal-ig-creative-stickers\|Instagram/Threads Downloader, AI Multimodal & Creative Stickers]] | [[Hoshino-Backend/utils/instagram\|Instagram/Threads]], [[Hoshino-Backend/utils/ai\|AI Engine]], [[Hoshino-Backend/utils/quoteSticker\|Quote/Brat Stickers]], [[Hoshino-Backend/commands/README\|Commands MOC]] | 2026-12-02 |
| `TASK-015` | [[tasks/solved/TASK-015-group-productivity-moderation-broadcast\|Group Productivity, Moderation & Safe Broadcast]] | [[Hoshino-Backend/repositories/productivity.repository\|Productivity Repo]], [[Hoshino-Backend/services/reminderScheduler\|Reminder Scheduler]], [[Hoshino-Backend/modules/baileys/utils/groupModeration\|Group Moderation]], [[Hoshino-Frontend/components/settings/GroupSettingsTab\|GroupSettingsTab]] | 2026-12-02 |
| `TASK-016` | [[tasks/solved/TASK-016-student-expressions-ai-momotalk-stickers\|Student Expression Sprites Integration (.hoshino AI, .momotalk & Stickers)]] | [[Hoshino-Backend/utils/expressions\|Expressions Engine]], [[Hoshino-Backend/utils/ai\|AI Engine]], [[Hoshino-Backend/utils/momotalkScraper\|MomoTalk Scraper]], [[Hoshino-Backend/commands/bluearchive/hoshinoemote\|hoshinoemote]] | 2026-12-02 |
| `TASK-017` | [[tasks/solved/TASK-017-dependency-upgrade-audit\|Dependency Upgrades & Baileys v7/v8 Audit]] | [[Hoshino-Backend/README\|Backend MOC]], [[Hoshino-Frontend/README\|Frontend MOC]], [[Hoshino-Backend/modules/baileys/README\|Baileys MOC]] | 2026-12-04 |
| `TASK-018` | [[tasks/solved/TASK-018-baileys-7.0.1-upgrade\|Upgrade Baileys to 7.0.1]] | [[Hoshino-Backend/modules/baileys/README\|Baileys MOC]], [[Hoshino-Backend/modules/baileys/socket\|socket.ts]], [[Hoshino-Backend/modules/baileys/handlers/message.handler\|message.handler.ts]] | 2026-12-04 |
| `TASK-019` | [[tasks/solved/TASK-019-fix-igdl-video-detection\|Fix .igdl Video Detection]] | [[Hoshino-Backend/utils/instagram\|instagram.ts]], [[Hoshino-Backend/utils/media\|media.ts]], [[Hoshino-Backend/modules/baileys/utils/albumHelper\|albumHelper.ts]] | 2026-12-04 |
| `TASK-020` | [[tasks/solved/TASK-020-dynamic-cookies-crud\|Dynamic Cookies CRUD & yt-dlp]] | [[Hoshino-Backend/routes/README\|Routes MOC]], [[Hoshino-Backend/utils/instagram\|instagram.ts]], [[Hoshino-Frontend/components/dashboard/Navbar\|Navbar.tsx]] | 2026-12-04 |
| `TASK-021` | [[tasks/solved/TASK-021-fix-ci-cd-ytdlp-postinstall\|Fix CI/CD yt-dlp Postinstall Rate Limit]] | [[tasks/README\|Task Tracker Hub]], [[README\|Memory Hub]] | 2026-12-04 |
| `TASK-022` | [[tasks/solved/TASK-022-urgent-fix-postgres-malformed-array-group-settings\|Fix `PostgresError: malformed array literal: ""` in `updateGroupSettings()`]] | [[Hoshino-Backend/repositories/command.repository\|Command Repository]], [[Hoshino-Backend/commands/group/bot\|bot Command]], [[Hoshino-Backend/routes/agents\|Agents Routes]] | 2026-12-08 |
| `TASK-023` | [[tasks/solved/TASK-023-urgent-fix-downloader-enoent-and-command-timeouts\|Fix YouTube MP3 `ENOENT` & 60s `CommandTimeoutError` in Downloaders / `tomp4`]] | [[Hoshino-Backend/utils/ytdlp\|ytdlp.ts]], [[Hoshino-Backend/utils/youtube\|youtube.ts]], [[Hoshino-Backend/utils/twitter\|twitter.ts]], [[Hoshino-Backend/utils/facebook\|facebook.ts]], [[Hoshino-Backend/utils/media\|media.ts]], [[Hoshino-Backend/commands/utility/tovideo\|tovideo.ts]] | 2026-12-08 |
| `TASK-024` | [[tasks/solved/TASK-024-crashlytics-viewonce-and-stale-ai-triage\|Harden `viewonce.ts` Missing Media Handling & Triage Stale AI Crashlytics Issues]] | [[tasks/solved/TASK-032-remove-viewonce-and-antiviewonce\|Retired in TASK-032]], [[Hoshino-Backend/routes/crashlytics\|Crashlytics Routes]] | 2026-12-08 |
| `TASK-025` | [[tasks/solved/TASK-025-align-webui-page2-with-page1\|Align `webui.figcraft` Page 2 Core Pages With Page 1 Design System]] | [designs/webui.figcraft](../../designs/webui.figcraft), [[architecture/figcraft-mcp\|FigCraft MCP]], [[file_registry/02_DESIGNS_CI_AND_CONFIGS\|File Registry 02]] | 2026-12-08 |
| `TASK-026` | [[tasks/solved/TASK-026-align-webui-page3-with-page1\|Align `webui.figcraft` Page 3 Analytics Page With Page 1 Design System]] | [designs/webui.figcraft](../../designs/webui.figcraft), [[Hoshino-Frontend/pages/AnalyticsPage\|AnalyticsPage.tsx]], [[file_registry/02_DESIGNS_CI_AND_CONFIGS\|File Registry 02]] | 2026-12-08 |
| `TASK-027` | [[tasks/solved/TASK-027-complete-page3-analytics-tabs-and-mobile\|Complete All Page 3 Analytics Tab Screens & Mobile Views (20 Screens)]] | [designs/webui.figcraft](../../designs/webui.figcraft), [[Hoshino-Frontend/components/analytics/README\|Analytics UI]], [[file_registry/02_DESIGNS_CI_AND_CONFIGS\|File Registry 02]] | 2026-12-08 |
| `TASK-028` | [[tasks/solved/TASK-028-overhaul-page4-modals-sharp-system-and-mobile\|Overhaul Page 4 Modals & Console to Sharp Parallelogram System + Mobile Suite (24 Screens)]] | [designs/webui.figcraft](../../designs/webui.figcraft), [[Hoshino-Frontend/components/modals/README\|Frontend Modals]], [[Hoshino-Frontend/components/ChatConsoleModal\|ChatConsoleModal]], [[Hoshino-Frontend/components/AgentSettingsModal\|AgentSettingsModal]], [[file_registry/02_DESIGNS_CI_AND_CONFIGS\|File Registry 02]] | 2026-12-09 |
| `TASK-029` | [[tasks/solved/TASK-029-build-interactive-figcraft-prototype\|Build Interactive Runnable FigCraft Prototype (`webui.figcraft`)]] | [designs/webui.figcraft](../../designs/webui.figcraft), [[architecture/figcraft-mcp\|FigCraft MCP]], [[Hoshino-Frontend/pages/README\|Frontend Pages]], [[Hoshino-Frontend/components/modals/README\|Frontend Modals]], [[file_registry/02_DESIGNS_CI_AND_CONFIGS\|File Registry 02]] | 2026-12-09 |
| `TASK-030` | [[tasks/solved/TASK-030-frontend-redesign-sharp-parallelogram-system\|Rebuild `Hoshino-Frontend` From `webui.figcraft` (Sharp Parallelogram System + Dark/Light)]] | [designs/webui.figcraft](../../designs/webui.figcraft), [[Hoshino-Frontend/README\|Frontend MOC]], [[Hoshino-Frontend/theme/README\|Theme Store]], [[Hoshino-Frontend/components/ui/README\|Sharp UI Kit]], [[memory/01_SYSTEM_ARCHITECTURE_AND_FEATURES\|Memory 01]] | 2026-12-09 |
| `TASK-031` | [[tasks/solved/TASK-031-upgrade-baileys-7.2.0\|Upgrade `baileys` (`7.0.2` → `7.2.0`) & Adapt Hoshino Backend]] | [[Hoshino-Backend/modules/baileys/README\|Baileys MOC]], [[Hoshino-Backend/modules/baileys/auth\|PostgresAuth]], [[Hoshino-Backend/modules/baileys/socket\|SocketManager]], [[Hoshino-Backend/modules/baileys/utils/soundSticker\|SoundSticker]] | 2026-12-09 |
| `TASK-032` | [[tasks/solved/TASK-032-remove-viewonce-and-antiviewonce\|Remove `.rvo` (`viewonce`) & Anti-ViewOnce Features]] | [[Hoshino-Backend/modules/baileys/utils/groupModeration\|Group Moderation]], [[Hoshino-Backend/repositories/command.repository\|Command Repository]], [[Hoshino-Frontend/components/settings/GroupSettingsTab\|GroupSettingsTab]] | 2026-12-09 |
| `TASK-033` | [[tasks/solved/TASK-033-interactive-button-test-and-dispatch\|Interactive Button Dispatch Readiness & `.btntest` Command]] | [[Hoshino-Backend/commands/utility/btntest\|btntest Command]], [[Hoshino-Backend/services/commandLoader\|CommandLoader]], [[Hoshino-Backend/services/contextBuilder\|ContextBuilder]], [[Hoshino-Backend/modules/baileys/utils/messageParser\|MessageParser]] | 2026-12-09 |
| `TASK-034` | [[tasks/solved/TASK-034-interactive-button-fallback-and-panel-edit-mode\|Per-Agent Interactive Button Toggle, Legacy Fallback & Hybrid Panel Edit/Replace Mode]] | [[Hoshino-Backend/modules/baileys/utils/commandMenuPanel\|CommandMenuPanel]], [[Hoshino-Backend/commands/owner/buttonmode\|buttonmode Command]], [[Hoshino-Backend/repositories/agent.repository\|AgentRepository]], [[Hoshino-Frontend/components/settings/GeneralSettingsTab\|GeneralSettingsTab]] | 2026-12-09 |
| `TASK-035` | [[tasks/solved/TASK-035-fix-menu-nativeflow-nack-479-and-frontend-autosave\|Fix `.menu` `smax-invalid (479)` Rejection, Async NACK Legacy Fallback & Frontend Switch Auto-Save]] | [[Hoshino-Backend/commands/utility/help\|help.ts]], [[Hoshino-Backend/modules/baileys/utils/commandMenuPanel\|commandMenuPanel.ts]], [[Hoshino-Backend/modules/baileys/utils/interactiveMessages\|interactiveMessages.ts]], [[Hoshino-Frontend/components/settings/GeneralSettingsTab\|GeneralSettingsTab.tsx]] | 2026-12-09 |
| `TASK-036` | [[tasks/solved/TASK-036-urgent-queue-clipboard-audiosticker-baileys-audit\|Execute Active Urgent Queue (`URGENT-003`, `URGENT-004`, `URGENT-005`)]] | [[URGENT_TASKS\|Urgent Tasks Queue]], [[Hoshino-Frontend/utils/clipboard\|clipboard.ts]], [[Hoshino-Frontend/components/modals/PairingCodeGuide\|PairingCodeGuide]], [[Hoshino-Backend/modules/baileys/socket\|SocketManager]], [[Hoshino-Backend/modules/baileys/utils/soundSticker\|SoundSticker]] | 2026-12-11 |
| `TASK-037` | [[tasks/solved/TASK-037-fix-facebook-photo-and-ig-twitter-album-downloaders\|Fix Facebook Photo Icon Bug & IG/Twitter Album Downloaders]] | [[Hoshino-Backend/utils/facebook\|facebook.ts]], [[Hoshino-Backend/utils/instagram\|instagram.ts]], [[Hoshino-Backend/utils/twitter\|twitter.ts]], [[Hoshino-Backend/modules/baileys/utils/albumHelper\|albumHelper.ts]] | 2026-12-11 |
| `TASK-038` | [[tasks/solved/TASK-038-increase-sticker-limit-5mb-30s\|Raise Animated & Sound Sticker Limits to 5 MB & Max 30s Duration]] | [[Hoshino-Backend/utils/sticker\|sticker.ts]], [[Hoshino-Backend/commands/utility/sticker\|sticker.ts]], [[Hoshino-Backend/commands/utility/soundsticker\|soundsticker.ts]] | 2026-12-11 |
| `TASK-039` | [[tasks/solved/TASK-039-fix-light-mode-parallelogram-and-mobile-ui\|Unify Light Mode Sharp Parallelogram Geometry & Fix All Mobile UI Bugs]] | [[Hoshino-Frontend/README\|Frontend MOC]], [[Hoshino-Frontend/pages/README\|Frontend Pages]], [[Hoshino-Frontend/components/README\|Frontend Components]] | 2026-12-11 |
| `TASK-040` | [[tasks/solved/TASK-040-design-android-figcraft-pages\|Design Complete Android Container, OTA Updater & Local LLM UI (`designs/android.figcraft`)]] | [designs/android.figcraft](../../designs/android.figcraft), [[android/README\|Hoshino Android]], [[android/ui/README\|Compose UI]] | 2026-12-11 |
| `TASK-041` | [[tasks/solved/TASK-041-local-llm-and-android-web-endpoints\|Android Phase 1 — Local LLM Bridge, System Version Endpoint & WebUI AI Reuse]] | [[architecture/android-version\|Android Version Plan]], [[Hoshino-Backend/routes/system\|System Routes]], [[Hoshino-Backend/utils/localLlm\|localLlm.ts]], [[Hoshino-Frontend/components/chat/ChatUnreadSummaryCard\|ChatUnreadSummaryCard]], [[Hoshino-Frontend/components/modals/CrashTriageCard\|CrashTriageCard]] | 2026-12-11 |
| `TASK-042` | [[tasks/solved/TASK-042-android-pglite-node-portability-and-bundle\|Android Phase 2 — `nodejs-mobile` Shims, `@electric-sql/pglite` Adapter & OTA Bundle]] | [[architecture/android-version\|Android Version Plan]], [[Hoshino-Backend/utils/androidShim\|androidShim.ts]], [[Hoshino-Backend/utils/dbAdapter\|dbAdapter.ts]], [[Hoshino-Backend/utils/imageProcessor\|imageProcessor.ts]] | 2026-12-11 |
| `TASK-043` | [[tasks/solved/TASK-043-android-sharp-ui-container-isolation-and-ota\|Android Phase 3 — `:container` Isolation, Layer-2 Slot A/B OTA & Sharp Compose UI]] | [[architecture/android-version\|Android Version Plan]], [[android/README\|Hoshino Android]], [[android/ui/README\|Compose UI]], [designs/android.figcraft](../../designs/android.figcraft) | 2026-12-11 |
| `TASK-044` | [[tasks/solved/TASK-044-android-llama-cpp-triage-and-ci-cd\|Android Phase 4 — Built-in `llama.cpp` JNI, Offline Triage & Android CI/CD]] | [[architecture/android-version\|Android Version Plan]], [[android/README\|Hoshino Android]], [[android/llm/README\|Local LLM]], [[file_registry/02_DESIGNS_CI_AND_CONFIGS\|File Registry 02]] | 2026-12-11 |
| `TASK-045` | [[tasks/solved/TASK-045-android-consistent-signing-and-backend-ffmpeg-fix\|Persistent Android APK Signing, FFmpeg 9.1 `fps_mode` Fix & Release `ota-v2.5.0` Rebuild]] | [[android/README\|Android MOC]], [[Hoshino-Backend/utils/sticker\|sticker.ts]], [release-android-ota.yml](../../.github/workflows/release-android-ota.yml) | 2026-12-14 |
| `TASK-046` | [[tasks/solved/TASK-046-vectorcraft-hoshino-icons-and-release\|VectorCraft Hoshino App Icon & WebUI Favicon Generation]] | [hoshino-app-icon.vectorcraft](../../designs/hoshino-app-icon.vectorcraft), [hoshino-webui-icon.vectorcraft](../../designs/hoshino-webui-icon.vectorcraft), [[android/README\|Android MOC]], [[Hoshino-Frontend/README\|Frontend MOC]] | 2026-12-14 |
| `TASK-047` | [[tasks/solved/TASK-047-fix-android-node18-boot-and-container-race\|Fix `slot_b v2.5.0` OTA 60s Probe Timeout (`nodejs-mobile v18.20.4` Compat & `:container` Boot Race)]] | [[Hoshino-Backend/utils/androidShim\|androidShim.ts]], [[android/container/NodeContainerJni\|NodeContainerJni]], [build-android-bundle.ts](../../Hoshino-Backend/scripts/build-android-bundle.ts), [release-android-ota.yml](../../.github/workflows/release-android-ota.yml) | 2026-12-14 |

---

## 🧩 Task File Convention
Create one Markdown note per task named `TASK-<NNN>-<kebab-slug>.md` inside the matching stage folder:
1. Write Pre-Implementation Thinking in `docs/tasks/pending/TASK-<NNN>-<slug>.md` (or `in-progress/` if starting immediately).
2. Move the file into `docs/tasks/in-progress/` while executing and keep `status: in_progress` + checklist synced.
3. Move the file into `docs/tasks/solved/` once code + `docs/` memory + automated checks pass (`status: solved`).
4. Delete (prune) the file from `docs/tasks/solved/` and its row here once confirmed running cleanly by the user.
