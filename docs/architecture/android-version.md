---
tags: [memory, architecture, plan, android, ota, pglite, local-llm, design]
aliases: [Android Version Plan, Hoshino Android Architecture, Android Implementation Blueprint]
updated: 2026-12-11
---

# 📱 Hoshino Android Version — Architecture & Phased Implementation Plan

> **Parent Hub**: [[architecture/README|Architecture Blueprints]] · **Android MOC**: [[android/README|Hoshino Android MOC]] · **UI Spec**: [designs/android.figcraft](../../designs/android.figcraft) ([[tasks/solved/TASK-040-design-android-figcraft-pages|TASK-040]])

> [!NOTE]
> Full technical blueprint to turn the Phase 1 Android shell ([android/](../../android)) into a production, self-hosted `arm64-v8a` Android application featuring:
> 1. **Self-Contained Runtime + Embedded Database**: `nodejs-mobile` (`libnode.so` in `jniLibs/arm64-v8a/`) running in an isolated `:container` Android process + `@electric-sql/pglite` WASM PostgreSQL (`NodeFS`).
> 2. **2-Layer Repo Update Architecture**: Native binaries inside the APK (**Layer 1**), plus atomic Slot A/B OTA updates for Backend/Frontend JS bundles via GitHub Releases `manifest.json` + SHA-256 + 30s health auto-rollback (**Layer 2**).
> 3. **Privacy-First On-Device Small LLM**: Built-in `llama.cpp` JNI (`libllama_jni.so`, `Qwen2.5-0.5B/1.5B` GGUF) serving `127.0.0.1:8081` for **Unread Chat Summarizer** & **Crashlytics Local Triage** inside WebUI modals, plus **Offline Kotlin Log Triage** when the JS runtime fails to boot.
> 4. **Sakura Pink Sharp Parallelogram UI**: Full Dark/Light theme parity matching [designs/android.figcraft](../../designs/android.figcraft).

---

## 🎯 User-Confirmed Architectural Decisions

| Decision Axis | Confirmed Choice | Why & Impact |
| :--- | :--- | :--- |
| **Container Runtime & DB** | **`nodejs-mobile` (`libnode.so`) + `@electric-sql/pglite` (`NodeFS`)** + pure-JS/Android media fallbacks | Runs self-hosted on non-rooted `targetSdk 35` devices without Termux/PRoot `ptrace` overhead or Android `seccomp` SysV shared-memory crashes (`postgres`). Requires Backend DB/runtime/sharp portability layer. |
| **Local Small LLM Engine** | **Built-in `llama.cpp` JNI (`libllama_jni.so`) + GGUF + local HTTP `127.0.0.1:8081`** | 100% offline, user-selectable `Qwen2.5-0.5B` / `1.5B` `Q4_K_M` models, serves WebUI (`Summarize Unread`, `Triage (Local AI)`) AND direct offline Kotlin `LocalLogTriageSheet`. |
| **APK Build & OTA Host** | **GitHub Actions Android CI + GitHub Releases** (+ local Android Studio) | Windows dev host lacks JDK/Android SDK; CI compiles APK (SDK/NDK + cached `libnode.so`), builds Layer-2 OTA `.tar.gz` bundles, and generates `manifest.json`. |
| **UI Strategy** | **Hybrid WebUI Reuse + Sharp Native Compose** | Reuses `ChatConsoleModal` & `CrashlyticsIssueDetail` via WebView (receives OTA updates automatically), while upgrading native Compose tabs (`Runtime`, `Console`, `Logs`, `OTA & AI`) to Sharp Parallelogram geometry. |

---

## ⚠️ Verified System Blockers & Engineering Solutions

Codebase inspection identified 7 hard platform constraints that shape this implementation:

1. **Android 10–15 (`targetSdk 35`) W^X Binary Restriction**
   - [build.gradle.kts](../../android/app/build.gradle.kts) enforces `targetSdk = 35`. Android SELinux blocks `execve()` on files stored in writable app directories (`filesDir/hoshino-container/runtime/`).
   - **Solution**: All native ELF executables/shared libs (**Layer 1**: `libnode.so`, `libllama_jni.so`, `libffmpeg.so` wrapper if bundled) MUST ship inside APK `jniLibs/arm64-v8a/` (extracted to `nativeLibraryDir` via `packaging.jniLibs.useLegacyPackaging = true` in `app/build.gradle.kts`). Layer-2 OTA (`slots/slot_a/`, `slots/slot_b/`) stores **only pure JS/WASM/static assets** (`backend/backend.mjs`, `pglite.*`, `frontend/`).

2. **`libnode.so` Single-Instance V8 Constraint**
   - `nodejs-mobile` initializes `v8::V8::InitializePlatform` once per OS process; calling `stop` -> `start` or switching OTA slots in the same process crashes V8.
   - **Solution**: Run [HoshinoContainerService.kt](../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt) in a dedicated OS process (`android:process=":container"` in [AndroidManifest.xml](../../android/app/src/main/AndroidManifest.xml)) bound to the UI process via Android `Messenger` IPC + persistent status/log files. Stopping or swapping OTA slots cleanly flushes SQLite/PGlite WAL and kills `:container` without restarting the UI Activity.

3. **Baileys `7.2.0` Node 20+ Check (`engine-requirements.js`)**
   - Prebuilt `nodejs-mobile` binaries stop at **Node v18.20.4**, while `baileys 7.2.0` checks `node >= 20` at install and uses `URL.canParse` (`baileys/lib/Utils/link-preview.js:371`).
   - **Solution**: Keep CI flexible with a prebuilt `nodejs-mobile v18.20.4` fast-track OR custom Node 20 `libnode.so` build workflow, AND inject `androidShim.ts` at line 1 of the backend bundle (`globalThis.crypto ??= webcrypto`, `URL.canParse ??= ...`, `Promise.withResolvers ??= ...`) so Baileys `7.2.0` runs cleanly even on Node 18.20.4.

4. **Embedded PostgreSQL (`Bun.SQL` -> `@electric-sql/pglite`)**
   - [db.ts](../../Hoshino-Backend/src/utils/db.ts) uses `import { SQL } from "bun"` (`sql` tagged templates across repositories, `sql.unsafe` in `database.repository.ts:464-465`, `sql.begin` in `migration.repository.ts:268` & `productivity.repository.ts:200`).
   - **Solution**: Introduce `dbAdapter.ts` inside `Hoshino-Backend/src/utils/`. When `HOSHINO_DB_MODE=pglite` (or `HOSHINO_CONTAINER=1`), export a tagged-template `sql` proxy + `.unsafe()` + `.begin()` backed by `new PGlite({ fs: new NodeFS(process.env.HOSHINO_PGDATA) })`, keeping empty-array parameter consistency (`command.repository.ts`).

5. **`Bun.*` Globals & Elysia Node Adapter**
   - Codebase search found `Bun.*` in only 4 source files: `db.ts` (`Bun.SQL`), `crashlytics.ts` (`Bun.CryptoHasher`, `Bun.version`), `networkGuard.ts:199` (`Bun.spawn` in unified `runCommandWithTimeout`), and `btntest.ts:501` (`Bun.sleep`).
   - **Solution**: Guard runtime detection (`typeof Bun === "undefined"` -> `node:crypto`, `node:child_process`, `setTimeout`) and select `@elysiajs/node/websocket` adapter in [index.ts](../../Hoshino-Backend/src/index.ts) when booting under Node.js.

6. **Native Image Processing (`sharp`) & `ffmpeg` on Android Bionic**
   - `sharp` (`^0.35.4`) is imported across 10 files (`media.ts`, `sticker.ts`, `expressions.ts`, `momotalkScraper.ts`, `quoteSticker.ts`, `schaledb.ts`, `waifu.ts`, etc.) and relies on desktop `libvips` `.node` binaries.
   - **Solution**: Route image transforms through `src/utils/imageProcessor.ts` — native `sharp` on Desktop/VPS, and `@img/sharp-wasm32` / `jimp` (+ graceful SVG fallback) when `HOSHINO_CONTAINER=1`. Route `ffmpeg` binary discovery cleanly using `ANDROID_NATIVE_LIB_DIR` / `PATH`.

7. **Persistent Data Across OTA Slot Swaps & Dynamic Port Resolution**
   - `Hoshino-Backend` uses `process.cwd()/data/...` in `raid.ts`, `expressions.ts`, `momotalkScraper.ts`, and `schaledb.ts`, while [api.ts](../../Hoshino-Frontend/src/services/api.ts) and [ChatConsoleModal.tsx](../../Hoshino-Frontend/src/components/ChatConsoleModal.tsx) hardcode port `:3040`.
   - **Solution**: Resolve mutable data (`schaledb/`, `cookies/`, `logs/`) under `process.env.HOSHINO_DATA_DIR` outside `slots/slot_a` and `slots/slot_b`, and update `api.ts` + `ChatConsoleModal.tsx` to use same-origin `window.location.origin` (`window.location.host` for WebSocket) whenever served from Backend (`port !== "3041"`).

---

## 🏗️ End-to-End Dual-Process & OTA Architecture

```mermaid
flowchart TB
    subgraph UIProc ["Main UI Process (MainActivity + Compose + WebView)"]
        SHELL["HoshinoAppShell (4 Tabs)<br/>Runtime · Console · Logs · OTA & AI"]
        WV["WebView Shell + window.HoshinoAndroid<br/>(ChatConsoleModal + CrashlyticsIssueDetail)"]
        OTA["OtaManager (GitHub Releases)<br/>SHA-256 Verify + Slot A/B Atomic Swap + 30s Probe"]
        LLM["LlamaEngine (libllama_jni.so)<br/>Local HTTP 127.0.0.1:8081 + Offline Log Triage"]
    end

    subgraph IPC ["Android Binder / Loopback"]
        MSG["Messenger IPC (Start / Stop / SwitchSlot / Logs)"]
        HTTP_API["HTTP/WS 127.0.0.1:3040"]
        HTTP_LLM["OpenAI HTTP 127.0.0.1:8081"]
    end

    subgraph ContainerProc ["Isolated :container Process (HoshinoContainerService)"]
        NODE["libnode.so (JNI Thread)<br/>boots active slot/backend/backend.mjs"]
        ELYSIA["ElysiaJS (@elysiajs/node/websocket)<br/>REST + WS + Static HOSHINO_FRONTEND_DIR + /api/system/version"]
        WA["Baileys 7.2.0 SocketManager"]
        PGLITE["@electric-sql/pglite (NodeFS -> persistent pgdata/)"]
    end

    subgraph Storage ["App Sandbox (filesDir/hoshino-container/)"]
        SLOTS["slots/slot_a/ & slots/slot_b/ (Layer 2 OTA JS + Frontend)"]
        PERSIST["pgdata/ · data/ · models/*.gguf (Survives OTA Swaps)"]
    end

    SHELL --> MSG --> NODE
    WV <--> HTTP_API <--> ELYSIA
    ELYSIA --> HTTP_LLM --> LLM
    SHELL --> OTA --> SLOTS
    NODE --> SLOTS
    ELYSIA --> WA & PGLITE
    PGLITE --> PERSIST
    LLM --> PERSIST
```

---

## 📦 Layer 2 OTA Manifest Contract (`manifest.json`)

Published as a GitHub Release asset alongside `hoshino-ota-bundle.tar.gz`:

```json
{
  "bundleVersion": "2.5.0",
  "minNativeVersion": 1,
  "releasedAt": "2026-12-11T12:00:00Z",
  "archiveUrl": "https://github.com/<owner>/Hoshino/releases/download/ota-v2.5.0/hoshino-ota-bundle.tar.gz",
  "sha256": "<hex-sha256-of-tar-gz>",
  "sizeBytes": 18432000,
  "changelog": [
    "Baileys interactive panel fallback fix",
    "Added WebUI Privacy Unread Summarizer & Crash Triage"
  ]
}
```

### Atomic Rollout & Auto-Rollback State Machine
1. **Preflight Gate**: Compare `manifest.minNativeVersion <= BuildConfig.VERSION_CODE`. If exceeded, block Stage button and prompt Layer-1 APK upgrade.
2. **Stage & Verify**: Download `.tar.gz` to `ota_staging/`, verify streaming SHA-256 against `manifest.sha256`, extract to **inactive slot** (`slot_b` when `slot_a` is active).
3. **Tentative Boot**: Persist `pendingSlot = B`, `previousSlot = A`, `bootAttempts = 0`, send `ACTION_SWITCH_SLOT` over `Messenger` IPC (`:container` restarts cleanly on Slot B).
4. **30s Health Probe**: Poll `GET http://127.0.0.1:<port>/api/system/version` (`200 OK` + `bundleVersion == "2.5.0"` + DB initialized).
   - Pass -> Commit `activeSlot = B`, clear `pendingSlot`.
   - Timeout (`30s`) or `:container` exit -> Auto-rollback `activeSlot = A`, reboot `:container` on Slot A, log structured incident for **Offline Log Triage**.

---

## 🗺️ 4-Phase Execution Plan (Token-Safe Milestones)

Because coding all subsystems in one massive turn risks hitting context limits, execution is decomposed into **4 self-contained, verifiable pending tasks**:

| Phase | Queued Task | Scope & Deliverables | Automated Checks |
| :--- | :--- | :--- | :--- |
| **Phase 1** | [[tasks/solved/TASK-041-local-llm-and-android-web-endpoints\|TASK-041]] *(Solved)* | Backend `localLlm.ts`, `privacyTriage.ts`, `GET /api/system/version`, `HOSHINO_FRONTEND_DIR` SPA serving, `/summarize` & `/triage` routes; Frontend dynamic API/WS origin, `Summarize Unread` (`ChatUnreadSummaryCard.tsx`), `Triage (Local AI)` (`CrashTriageCard.tsx`). | Backend `typecheck`, `lint`, `bun test`; Frontend `typecheck`, `lint`, `build`; `docs/` + `code-search` + `path-resolver`. |
| **Phase 2** | [[tasks/solved/TASK-042-android-pglite-node-portability-and-bundle\|TASK-042]] *(Solved)* | Backend `androidShim.ts` (Node 18/20 shims + `HOSHINO_DATA_DIR`), `dbAdapter.ts` (`@electric-sql/pglite` `NodeFS`), `@elysiajs/node` adapter, `Bun.*` runtime guards, `imageProcessor.ts` (`sharp` Android fallback), `build-android-bundle.ts` packager, PGlite tests. | Host PGlite integration tests (`initAuthDatabase`, CRUD, `sql.begin`), bundled `.mjs` dry-boot smoke check on Node + `typecheck`/`lint`/`bun test`. |
| **Phase 3** | [[tasks/solved/TASK-043-android-sharp-ui-container-isolation-and-ota\|TASK-043]] *(Solved)* | Android Sakura Sharp Parallelogram Compose UI ([designs/android.figcraft](../../designs/android.figcraft) Screens 01–08), `android:process=":container"` + `Messenger` IPC + `NodeContainerJni` (`libnode.so`), `OtaManager` Slot A/B SHA-256 + 30s health watchdog, enhanced `HoshinoWebBridge` (`window.HoshinoAndroid`), JUnit tests. | Static Android cross-check + JUnit test suites; Gradle verification queued for CI runner / Android Studio. |
| **Phase 4** | [[tasks/solved/TASK-044-android-llama-cpp-triage-and-ci-cd\|TASK-044]] *(Solved)* | C++ NDK `llama.cpp` JNI (`CMakeLists.txt`, `llama_jni.cpp`), `LlamaEngine`, `ModelDownloadManager` (`Qwen2.5` GGUF + 5m idle unload), loopback `127.0.0.1:8081` HTTP server, offline `LocalLogTriageSheet`, GitHub Actions `android-ci.yml` & `release-android-ota.yml`. | GitHub Actions Android CI (`gradle -p android testDebugUnitTest assembleDebug` + OTA dry-run bundle), end-to-end device checklist. |

---

## 📁 Proposed File Inventory (`[NEW]` & `[MODIFY]`)

### Hoshino-Backend (`Hoshino-Backend/`)
- **`[MODIFY]`** [src/index.ts](../../Hoshino-Backend/src/index.ts) — Conditional `@elysiajs/node/websocket` adapter when `typeof Bun === "undefined"`, mount `systemRoutes`, serve static SPA from `HOSHINO_FRONTEND_DIR`.
- **`[MODIFY]`** [src/utils/db.ts](../../Hoshino-Backend/src/utils/db.ts) & **`[NEW]`** `src/utils/dbAdapter.ts` — Tagged-template `sql` abstraction supporting `Bun.SQL` (Postgres) and `@electric-sql/pglite` (`NodeFS` on `HOSHINO_PGDATA`).
- **`[NEW]`** `src/utils/androidShim.ts` — Node 18/20 shims (`URL.canParse`, `Promise.withResolvers`, `globalThis.crypto`) + `resolveDataDir()` (`HOSHINO_DATA_DIR`).
- **`[NEW]`** `src/utils/imageProcessor.ts` — Adapter routing native `sharp` (server) vs `@img/sharp-wasm32` / `jimp` (Android container), updating `sharp` imports safely.
- **`[NEW]`** `src/utils/localLlm.ts` & `src/utils/privacyTriage.ts` — Local OpenAI-compatible HTTP client (`127.0.0.1:8081`, configurable `LOCAL_LLM_URL`) + redacted chat digest & crash triage prompt/parsers.
- **`[NEW]`** `src/routes/system.ts` — `GET /api/system/version` & graceful shutdown hook for `:container` OTA swaps.
- **`[MODIFY]`** [src/routes/messages.ts](../../Hoshino-Backend/src/routes/messages.ts) & [src/routes/crashlytics.ts](../../Hoshino-Backend/src/routes/crashlytics.ts) — Add `POST /api/agents/:id/chats/:jid/summarize` and `POST /api/crashlytics/issues/:id/triage`.
- **`[MODIFY]`** [src/services/crashlytics.ts](../../Hoshino-Backend/src/services/crashlytics.ts), [src/utils/networkGuard.ts](../../Hoshino-Backend/src/utils/networkGuard.ts), `btntest.ts`, cache paths (`raid.ts`, `expressions.ts`, `momotalkScraper.ts`, `schaledb.ts`, `cookies.ts`) — Replace bare `Bun.*` / hardcoded `cwd()` assumptions.
- **`[NEW]`** `scripts/build-android-bundle.ts` & `tests/localLlmAndSystem.test.ts`, `tests/pgliteAdapter.test.ts`.

### Hoshino-Frontend (`Hoshino-Frontend/`)
- **`[MODIFY]`** [src/services/api.ts](../../Hoshino-Frontend/src/services/api.ts) & [src/types.ts](../../Hoshino-Frontend/src/types.ts) — Same-origin API/WS resolution + `fetchSystemVersion()`, `summarizeAgentChat()`, `triageCrashIssue()`.
- **`[MODIFY]`** [src/components/ChatConsoleModal.tsx](../../Hoshino-Frontend/src/components/ChatConsoleModal.tsx) & **`[NEW]`** `src/components/chat/ChatUnreadSummaryCard.tsx` — Dynamic WS host + `+ Summarize Unread` action & inline privacy digest panel.
- **`[MODIFY]`** [src/components/modals/CrashlyticsIssueDetail.tsx](../../Hoshino-Frontend/src/components/modals/CrashlyticsIssueDetail.tsx) & **`[NEW]`** `src/components/modals/CrashTriageCard.tsx` — `Triage (Local AI)` action & inline root-cause suggestion card.

### Android (`android/`) & CI/CD (`.github/workflows/`)
- **`[MODIFY]`** [android/app/build.gradle.kts](../../android/app/build.gradle.kts), [android/gradle/libs.versions.toml](../../android/gradle/libs.versions.toml), [AndroidManifest.xml](../../android/app/src/main/AndroidManifest.xml) — NDK/CMake ABI `arm64-v8a`, `packaging.jniLibs.useLegacyPackaging = true`, `android:process=":container"` on `HoshinoContainerService`, serialization deps.
- **`[NEW]`** Native C++/JNI: `android/app/src/main/cpp/CMakeLists.txt`, `node_bridge.cpp`, `llama_jni.cpp` (+ CI artifact fetch for prebuilt `libnode.so` & `llama.cpp`).
- **`[MODIFY]`** [HoshinoContainerManager.kt](../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt), `ContainerConfig.kt`, `ContainerState.kt`, `ContainerFilesystemLayout.kt`, `HoshinoContainerService.kt`, `HoshinoWebBridge.kt` + **`[NEW]`** `ContainerIpcBridge.kt`, `NodeContainerJni.kt`, `OtaManager.kt`, `SlotManifest.kt`.
- **`[NEW]`** Local AI Kotlin package (`llm/`): `LlamaEngine.kt`, `ModelDownloadManager.kt`, `LocalLlmHttpServer.kt`, `OfflineLogTriageAnalyzer.kt`.
- **`[MODIFY]`** & **`[NEW]`** Sharp Parallelogram Compose UI (`ui/`): Refactor `theme/` + `HoshinoAppShell.kt` (4 tabs) + `ContainerScreen.kt` + `WebConsoleScreen.kt` + `ContainerLogsScreen.kt`; add `SharpComponents.kt`, `OtaAndAiScreen.kt`, `OtaRolloutSheet.kt`, `LocalLogTriageSheet.kt`, and unit tests.
- **`[NEW]`** `.github/workflows/android-ci.yml` & `.github/workflows/release-android-ota.yml`.

---

## ✅ Verification Plan

### Automated Checks (Local + GitHub Actions CI)
1. **Host Checks (Phases 1 & 2)**:
   - `cd Hoshino-Backend && bun run typecheck && bun run lint && bun test` (including mocked Local LLM & live PGlite schema/transaction tests).
   - `cd Hoshino-Frontend && bun run typecheck && bun run lint && bun run build`.
   - `bun run .agents/skills/code-search/scripts/search-code.ts --sync` and `bun run .agents/skills/path-resolver/scripts/resolve-path.ts --audit` (`0` broken links).
2. **Android CI Runner (Phases 3 & 4 — `.github/workflows/android-ci.yml`)**:
   - Ubuntu runner installs NDK + JDK 17 + `libnode.so` + builds `dist/android/` JS bundle + runs `./gradlew testDebugUnitTest assembleDebug`.

### Manual Device Verification Checklist (Physical `arm64-v8a` Android 10–15 Device)
1. **First Boot & Isolation**: Install CI/Android Studio debug APK, tap **Start Container**, verify `ContainerScreen` reaches `RUNNING`, `PGData Ready`, WhatsApp pairing works via `WebView`, and tapping **Stop** -> **Start** restarts cleanly without crashing the UI process.
2. **Layer-2 OTA & Rollback**: Publish a test GitHub Release OTA bundle -> trigger **Check Repo** & **Stage to Slot B** -> verify 5-step progress -> verify `Slot B` boots cleanly. Then upload a corrupted bundle (bad entrypoint) -> verify **30s health probe triggers automatic rollback to Slot A**.
3. **Privacy Small LLM (Idea 4)**: Download `Qwen2.5-0.5B-Instruct Q4_K_M` inside `OTA & AI` -> test **Summarize Unread** in `ChatConsoleModal`, **Triage (Local AI)** in `CrashlyticsIssueDetail`, **Diagnose AI** (`LocalLogTriageSheet`) while container is intentionally stopped on a conflicting port (`EADDRINUSE`), and verify `Auto-Unload RAM after 5m Idle` frees native heap.
