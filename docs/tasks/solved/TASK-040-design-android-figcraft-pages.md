---
id: TASK-040
status: solved
tags: [task, solved, figcraft, design, android, ota, local-llm]
aliases: [TASK-040, Design Android FigCraft UI Pages]
created: 2026-12-11
updated: 2026-12-11
---

# ✅ `TASK-040`: Design Complete Android Container, OTA Updater & Local LLM UI (`designs/android.figcraft`)

> **Status**: ✅ Solved *(Awaiting user interactive run verification in FigCraft Present mode)*
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

---

## 🎯 Objective & Scope
Replaced the empty placeholder [designs/android.figcraft](../../../designs/android.figcraft) (`412` bytes) with a full, interactive **Dark + Light** mobile UI specification copied cleanly from the WebUI **Sakura Pink Sharp Parallelogram System** & **Blueprint VFX** in [designs/webui.figcraft](../../../designs/webui.figcraft) and [tokens.css](../../../Hoshino-Frontend/src/styles/tokens.css).

Resolved all unclear Android architecture & UI boundaries across **8 cohesive Mobile screens (`390px` width) x 2 themes (`16` screens total)** plus an interactive **Prototype Page (`▶ Prototype — Android`)**:
1. **Screen 01 — `Container Runtime` (`SEC-AND-01`, `390×1060`)**: Self-hosted runtime lifecycle (`RUNNING` status pill), `LOCAL_CONTAINER` vs `REMOTE_HOST` selector, port inputs (`3040` backend / `8081` local LLM loopback), tactical slanted WakeLock switch, and Sandbox Payload Matrix (`jniLibs`, `Slot A`, `PGData`, `Qwen2.5-1.5B`).
2. **Screen 02 — `Web Console Shell` (`SEC-AND-02`, `390×880`)**: Native WebView address bar (`127.0.0.1:3040/#/console`) + `window.HoshinoAndroid` bridge status strip (`SLOT_A v2.4.1 · LLM READY :8081`) wrapping the OTA-synced Sharp WebUI (`AgentList` + quick shortcuts to `Analytics`, `PGData`, and `Crashlytics`).
3. **Screen 03 — `Chat Unread Summarizer` (`SEC-AND-03`, `390×980`, Idea 4 WebUI Reuse)**: Inside existing `ChatConsoleModal` (`Pin`, `Archive`, `+ Summarize Unread`), showing an inline on-device privacy digest card processed at `127.0.0.1:8081` over `ChatMessageList`.
4. **Screen 04 — `Container Logs & Triage` (`SEC-AND-04`, `390×880`)**: Native `ContainerLogsScreen` aligned to the Sharp Parallelogram System (`ALL`, `ERR`, `WARN` slanted chips, `COPY`, `CLEAR`, and **`Diagnose AI`** slanted CTA).
5. **Screen 05 — `Local Log Triage Sheet` (`SEC-AND-05`, `390×900`, Idea 4 Native Offline)**: Offline Kotlin-native bottom sheet triggered from `Diagnose AI` when the JS backend fails to boot, showing root-cause analysis (`EADDRINUSE`), matched log evidence, and 1-tap recovery actions (`Force Clean PID & Restart`, `Switch Port 3042`, `Rollback Slot A`).
6. **Screen 06 — `Crashlytics Local Triage` (`SEC-AND-06`, `390×960`, Idea 4 WebUI Reuse)**: Inside existing `CrashlyticsModal` (`Resolve`, `Ignore`, **`Triage (Local AI)`**), showing inline root-cause and impacted module cards above the stack trace and recent breadcrumbs.
7. **Screen 07 — `OTA Repo & Local LLM Hub` (`SEC-AND-07`, `390×1120`)**: Dedicated 4th bottom tab combining GitHub Repo OTA Bundle Updater (`Layer 2`, `v2.4.1 -> v2.5.0`, `SHA-256`, Atomic `Slot A / Slot B`, `[Stage v2.5.0 to Slot B]`, `[Check Repo]`) + On-Device Small LLM Engine (`llama.cpp ARM64`, `127.0.0.1:8081`, RAM gauge, `Auto-Unload RAM after 5m Idle`, Idea 4 toggles, and `models/` catalog).
8. **Screen 08 — `OTA Atomic Rollout & APK Gate` (`SEC-AND-08`, `390×900`)**: 5-step atomic deployment progress sheet (`Fetch -> SHA-256 -> Extract Slot B -> Swap & Boot -> 30s Probe`) + Layer 1 `minNative` APK upgrade compatibility gate.

---

## 🧩 Related Modules
- [designs/android.figcraft](../../../designs/android.figcraft)
- [designs/webui.figcraft](../../../designs/webui.figcraft)
- [[android/README|Hoshino Android MOC]]
- [[android/container/README|Android Container Package]]
- [[android/ui/README|Android Compose UI]]
- [[architecture/figcraft-mcp|FigCraft MCP Reference]]
- [[file_registry/02_DESIGNS_CI_AND_CONFIGS|Designs, CI/CD & Configs Registry]]

---

## 🗺️ Canvas & Prototype Map
- **`▶ Prototype — Android`** *(Opening Page, `id: 1112`, `iPhone 14` `390×844` portrait, `overflow: "vertical"` across all 16 frames)*:
  - 4 Flow Starting Points: `Android App Flow (Dark)` (`1113`), `Android App Flow (Light)` (`1228`), `OTA & Local AI (Dark)` (`1913`), `OTA & Local AI (Light)` (`2016`).
  - Wired interactions: 4-tab Android Bottom Navigation Bar (`Runtime`, `Console`, `Logs`, `OTA & AI`), `Open Web Console`, `Open Chat Console`, `Crashlytics` / `2 ISSUES`, `Diagnose AI`, `Stage v2.5.0 to Slot B`, `Back` / `Escape` sheet dismissal, and bi-directional `Theme Toggle` click + `Shift+T` Dark/Light mode switching across all 16 screens.
  - Present Links: Dark `figcraft://present/1113` · Light `figcraft://present/1228`.
- **`Page 1 — Android Screens`** (`id: 1`): Master `2×8` Dark (`y=0`) & Light (`y=1320`) design specification matrix bound to the imported `Hoshino Tokens` (`Dark` / `Light` variable modes).

---

## ✅ Verification Results
- **Design System & Contrast Audit (`design.audit` & `design.assert`)**:
  - `Hoshino Tokens` (`Dark` mode, `555` nodes): **Score `95.0`**, **`0` high**, **`0` medium**, `10` intentional highlight border `low` notices.
  - `Hoshino Tokens` (`Light` mode, `555` nodes): **Score `95.0`**, **`0` high**, **`0` medium**, `10` intentional highlight border `low` notices.
  - `design.assert` (`failOn: "medium"`, `minScore: 90`): **`ok: true`** (`0` high, `0` medium).
- **Prototype Export Validation (`file.exportPrototypeHtml` dry run)**: `16` frames exported cleanly (`2,889,364` bytes HTML payload), zero broken or cross-page link warnings.
- **Visual Inspection (`screenshot` `maxSize: 1600`)**: Inspected individual 1:1/high-res renders and full `2×8` Dark & Light matrices on both `Page 1 — Android Screens` and `▶ Prototype — Android`.
- **Saved Output**: [designs/android.figcraft](../../../designs/android.figcraft) (`236,591` bytes, `selection: []`).
