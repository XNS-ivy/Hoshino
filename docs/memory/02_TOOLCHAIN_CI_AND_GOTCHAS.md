---
tags: [memory, toolchain, ci-cd, gotchas, hoshino]
aliases: [Toolchain CI and Gotchas Memory]
updated: 2026-12-09
---

# Toolchain, CI/CD & Known Gotchas (`02`)

> **Parent Hub**: [[MEMORY|Project Memory]] · **Vault Root**: [[README|Internal Memory Hub]] · **Registry**: [[FILE_REGISTRY|File Registry]]

---

## 1. Verified Dependency & Runtime Gotchas
- **Baileys `7.0.2` (`Hoshino-Backend`)**:
  - Pinned to exact `baileys@7.0.2` (security release fixing Noise cert validation, SSRF media/link preview checks, media MAC verification, and `libsignal 6.0.1` without breaking `protobufjs`/`soundSticker.ts`; avoid jumping blindly to `7.1.x` without re-auditing `protococktail` & field `134`).
  - `getMessage` retry-receipt guard (`GHSA-mchp-4q3r-rw7m`): [[Hoshino-Backend/modules/baileys/socket|socket.ts]] enforces `requireFromMe: true` + `ownJids` on `resolveStoredProtoMessage()` whenever `key.fromMe !== false` (filtering out third-party incoming messages in `messageStore`), while still allowing `fromMe === false` event-creation lookups.
  - **Offline Queue `offline_batch` Drain (`URGENT-002` Resolved `2026-12-09`)**:
    - Baileys `7.0.x` only requests `<ib><offline_batch count="100"/></ib>` once on `CB:ib,,offline_preview` (`socket.js`), stalling queues with `>100` stanzas and causing 30s `Buffer timeout reached, auto-flushing` slices. Root attributes live on the child node `getBinaryNodeChild(node, "offline_preview")?.attrs.count`, **not** root `node.attrs`.
    - Resolved via [[Hoshino-Backend/modules/baileys/utils/offlineBatchDrain|offlineBatchDrain.ts]] (`attachOfflineBatchDrainer`), which counts incoming `attrs.offline` binary frames to pace extra `offline_batch(100)` requests, runs bounded idle fallback probes, and stops/cleans up on `CB:ib,,offline` or socket close.
    - Bounded `sock.profilePictureUrl(jid, "preview", 8_000)` in [[Hoshino-Backend/modules/baileys/socket|socket.ts]] to eliminate 60s `defaultQueryTimeoutMs` hangs on `/api/agents/:id/avatar`.
  - Import `type CacheStore` from root `"baileys"` rather than internal `baileys/lib/Types`.
  - `node_modules/baileys/lib/Utils/process-message.js` leaves `pollUpdateMessage` commented out, so custom `handleIncomingPollVote` in [[Hoshino-Backend/modules/baileys/handlers/message.handler|message.handler.ts]] MUST remain active.
  - `WAProto.proto` highest `Message` field is `114` (`pollResultSnapshotMessageV3`), leaving field `134` clear for [[Hoshino-Backend/modules/baileys/utils/soundSticker|soundSticker.ts]].
  - **Post-Restart Signal Session & Auth Durability (`URGENT-001` Resolved `2026-12-08`)**:
    - Never use fire-and-forget debounced writes for Signal state in [[Hoshino-Backend/modules/baileys/auth|auth.ts]]: `PostgresAuth.keys.set()` MUST `await` serialized transactional persistence (`keyWriteQueue` + `db.begin`), `saveCreds()` MUST serialize via `credsSaveQueue`, and deleted keys MUST stay tombstoned against `keys.get()` until committed/overwritten so Baileys retry deletion cannot resurrect stale sessions.
    - When reading `app-state-sync-key`, ALWAYS hydrate via `proto.Message.AppStateSyncKeyData.fromObject()` (since protobuf `toJSON()` + `BufferJSON.reviver` leaves `keyData` as a base64 `string`, breaking `decodeSyncdPatch`), and keep unquoted scalar `lid-mapping` values as `string`.
    - Never register eager `process.exit(0)` on `SIGINT`/`SIGTERM` inside [[Hoshino-Backend/utils/logger|logger.ts]]; coordinate shutdown solely inside [[Hoshino-Backend/index|src/index.ts]] (`socketManager.shutdownAll()` -> `flushAllActivePostgresAuth()` -> `analytics.flush()` -> `logger.closeStream()`).
    - Route Baileys Pino `warn`/`error` diagnostics through [[Hoshino-Backend/modules/baileys/utils/baileysLogger|baileysLogger.ts]] (instead of `P({ level: "silent" })`), guard `handleConnectionClose` against superseded sockets (`sessions.get(safeAgentId) !== ctx.sock`), isolate `sock.ev.process` / `handleMessagesUpsert` per item, and bound `getOrFetchGroupMetadata()` (`5s` timeout, in-flight dedupe, `30s` per-socket negative cooldown).
- **`youtube-dl-exec` Postinstall Rate Limits (`.github/workflows/`)**:
  - CI ([ci.yml](../../.github/workflows/ci.yml)) sets `YOUTUBE_DL_SKIP_DOWNLOAD: "true"` during `bun install` because typecheck/lint jobs do not execute `yt-dlp`.
  - VPS CD ([deploy.yml](../../.github/workflows/deploy.yml)) scopes `GITHUB_TOKEN` strictly to `bun install` so `pm2 startOrReload --update-env` never inherits the workflow token.
- **Downloader Cookies Privacy**: `Hoshino-Backend/.gitignore` ignores `cookies/*` while tracking `cookies/.gitkeep`. Never commit real `*-cookie.txt` files.
- **`Bun.SQL` Array Literals (`TEXT[]` / `INT[]`)**: Passing a bare JS `[]` into a `sql\`...\`` tagged template serializes as `""` and fails with `PostgresError: malformed array literal: ""`. Always format explicitly (e.g., `toPgTextArrayLiteral()` in [[Hoshino-Backend/repositories/command.repository|command.repository.ts]]) and cast with `::text[]` / `::int[]`.
- **Cancellable `yt-dlp` & `ffmpeg` Subprocesses**: Never rely on JS `Promise.race` timeouts alone for `youtube-dl-exec` or `ffmpeg` — always use `runYtdlpJson()` / `runYtdlpDownload()` in [[Hoshino-Backend/utils/ytdlp|ytdlp.ts]] (kills child processes on timeout + resolves `media.%(ext)s` inside `fs.mkdtemp`) and `runCommandWithTimeout()` in [[Hoshino-Backend/utils/networkGuard|networkGuard.ts]]. Note: `yt-dlp` models `ytsearch1:` as `_type: "playlist"`, so NEVER pass `noPlaylist: true` (`--no-playlist`) on `ytsearch1:` queries or multi-item Instagram/social carousel extractions.
- **Frontend Oxlint Baseline**: `bun run lint` (`oxlint`) passes with `0` errors (`9` preexisting React hook warnings). Keep `react/only-export-components` clean by putting non-component helpers in `.ts` files.
- **Android Host Constraint**: The Windows workstation currently has no JDK / Android SDK / Gradle CLI installed; Android edits require strict static cross-checking until verified in Android Studio.

---

## 2. Agentic Workflow & Documentation Upgrade (`2026-12-08`)
- Added root [AGENTS.md](../../AGENTS.md) as the top-level operational directive hub.
- Converted domain-heavy MCP rules ([baileys-mcp-rule.md](../../.agents/rules/baileys-mcp-rule.md), [figcraft-rule.md](../../.agents/rules/figcraft-rule.md)) and added [android-container-rule.md](../../.agents/rules/android-container-rule.md) with `trigger: model_decision` to reduce always-on context bloat.
- Fixed stale rule versions (`baileys ^7.0.1`, `typescript 7.0.2`, `vite 8.4.1`) and removed the dangling `markdown-rule.md` reference in [internal-docs-memory.md](../../.agents/rules/internal-docs-memory.md).
- Added core rules (`code-modularization-rule.md`, `code-search-and-comments-rule.md`, `scratch-files-rule.md`, `skill-auto-selection-rule.md`, `urgent-tasks-rule.md`).
- Expanded skills from `3` to `11` by adding `code-search` (Bun TypeScript TF-IDF + auto-mirrored `docs/codebase/`), `commit`, `project-memory`, `urgent-tasks`, `skill-router`, `hoshino-backend`, `hoshino-frontend`, and `android-container`.
- Upgraded [resolve-path.ts](../../.agents/skills/path-resolver/scripts/resolve-path.ts) to validate `#Heading` anchors, `#Lstart-Lend` source line ranges, and workspace-wide links (`docs/`, `.agents/`, `AGENTS.md`, `README.md`).
- Added [[MEMORY|docs/MEMORY.md]], [[URGENT_TASKS|docs/URGENT_TASKS.md]], [[FILE_REGISTRY|docs/FILE_REGISTRY.md]], and [[codebase/INDEX|docs/codebase/INDEX.md]].

---

## 3. Incremental Modularization Watch List (`> 800` Lines)
Tracked under [code-modularization-rule.md](../../.agents/rules/code-modularization-rule.md) — split opportunistically when making substantial changes to these areas:
- **Backend**: `src/services/analytics.ts` (~2,016 lines), `src/repositories/gacha.repository.ts` (~1,922 lines), `src/routes/agents.ts` (~1,421 lines), `src/services/commandLoader.ts` (~1,141 lines), `src/services/contextBuilder.ts` (~1,114 lines), `src/utils/schaledb.ts` (~1,088 lines), `src/utils/expressions.ts` (~975 lines), `src/utils/ai.ts` (~877 lines), `src/modules/baileys/utils/interactiveMessages.ts` (~876 lines), `src/commands/bluearchive/upgrade.ts` (~874 lines).
- **Frontend**: `src/components/settings/SenseiTab.tsx` (~1,414 lines), `src/components/modals/DatabaseModal.tsx` (~1,188 lines), `src/components/settings/BlueArchiveSettingsTab.tsx` (~1,162 lines), `src/components/modals/CrashlyticsModal.tsx` (~1,080 lines), `src/components/modals/MigrateAgentModal.tsx` (~994 lines), `src/components/settings/InGroupCommandModal.tsx` (~948 lines), `src/components/AgentSettingsModal.tsx` (~869 lines), `src/components/chat/ChatInputFooter.tsx` (~827 lines).
