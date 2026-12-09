---
tags: [memory, toolchain, ci-cd, gotchas, hoshino]
aliases: [Toolchain CI and Gotchas Memory]
updated: 2026-12-09
---

# Toolchain, CI/CD & Known Gotchas (`02`)

> **Parent Hub**: [[MEMORY|Project Memory]] · **Vault Root**: [[README|Internal Memory Hub]] · **Registry**: [[FILE_REGISTRY|File Registry]]

---

## 1. Verified Dependency & Runtime Gotchas
- **Baileys `7.2.0` (`Hoshino-Backend`)**:
  - Upgraded to `baileys@7.2.0` (`libsignal 7.0.1`, `protococktail ^2.1029496320.0`, optional `sharp`).
  - `getMessage` & `fromMe` Scoping (`#3030` + `GHSA-mchp-4q3r-rw7m`): [[Hoshino-Backend/modules/baileys/socket|socket.ts]] & [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|interactiveMessages.ts]] store `messageStore` entries under both `${jid}:${id}` and `fromMe`-scoped `${jid}:${id}:${me|them}` via `storeCachedMessage()` / `getCachedMessage()`, configure explicit `recentMessageCache: { maxMessages: 512, ttlMs: 300_000 }`, enforce matching `expectedFromMe` in `resolveStoredProtoMessage()`, and fall back cleanly to `fromMe: false` for pre-upgrade secrets/polls.
  - **`message-secret` & `PostgresAuth.keys.listIds` (`#3030`)**: [[Hoshino-Backend/modules/baileys/auth|PostgresAuth.keys]] implements `listIds(type)` (`AsyncIterable<string>` via PostgreSQL `LIKE ... ESCAPE '!'` + L1 cache/tombstone reconciliation) and key-only `clear()` so Baileys cleans up per-chat `message-secret` entries cleanly without touching `auth.credentials` or sibling agents.
  - **Native Offline Catch-Up (`#3014`)**: `baileys@7.2.0` natively requests consecutive `<offline_batch>` chunks until `CB:ib,,offline`; the legacy `offlineBatchDrain.ts` helper was retired cleanly to prevent duplicate batch requests.
  - **Status & Group Status Delivery (`#2904`, `#3032`)**: `shouldIgnoreJid` excludes `status@broadcast` (`isJidBroadcast(jid) && !isJidStatusBroadcast(jid)`), and `handleIncomingStatusBroadcast()` intercepts both `status@broadcast` and `isGroupStatus` (`groupStatusMessageV2`) posts so Stories never hit DB chat timelines or command dispatch.
  - **Disconnect & Pairing Semantics (`#3013`, `#3016`)**: [[Hoshino-Backend/modules/baileys/handlers/connection.handler|connection.handler.ts]] stops reconnecting on `440 connectionReplaced` while preserving DB credentials, and surfaces `requestPairingCode()` server rejections (`rate-overlimit`) via `status_change` WebSocket broadcasts. Note `sock.query()` throws `Boom(408)` on timeout since `7.1.0`.
  - Bounded `sock.profilePictureUrl(jid, "preview", 8_000)` in [[Hoshino-Backend/modules/baileys/socket|socket.ts]] to eliminate 60s `defaultQueryTimeoutMs` hangs on `/api/agents/:id/avatar`.
  - Import `type CacheStore` and `isGroupStatusMessage` from root `"baileys"` rather than internal `baileys/lib/*`.
  - **Native `pollUpdateMessage` & Poll Fallbacks**: `7.2.0` decrypts polls natively in `processMessageAddon` (`messages.update`), while `handleIncomingPollVote()` in [[Hoshino-Backend/modules/baileys/handlers/message.handler|message.handler.ts]] provides eager LID/PN fallback decryption + deduplicated DB/analytics handling (`consumeHandledPollVote`).
  - **Interactive Menus, `479 smax-invalid` & Async NACK Fallback (`TASK-035`)**:
    - WhatsApp group/server endpoints can reject legacy `listMessage` (`mediatype="list"`) asynchronously ~200–450ms post-send with `<ack error="479"/>` (`smax-invalid`) AFTER `sock.sendMessage()` resolves (`mutation = false` in `messages-send.js`). Prefer `interactive.nativeFlow` `quick_reply` buttons (`<= 10` buttons per WhatsApp `MAX_QUICK_REPLY_BUTTONS` grouping rule) for production command hubs like `.help`/`.menu` (`buildHelpMenuQuickButtons()`).
    - Always handle `WAMessageStatus.ERROR` in `handleMessagesUpdateEvents()` ([[Hoshino-Backend/modules/baileys/utils/interactiveMessages|interactiveMessages.ts]] -> `handleInteractiveSendNackFallback()` in [[Hoshino-Backend/modules/baileys/utils/commandMenuPanel|commandMenuPanel.ts]]) to mark rejected rows `"failed"` in PostgreSQL, clear invalid keys from `panelMemoryCache`, and deliver Legacy fallback text atomically.
  - **Sound Stickers under `protococktail`**: `protococktail ^2` now defines field `134` (`audioStickerMessage`) and `StickerMessage.audioMessage` (`26`); [[Hoshino-Backend/modules/baileys/utils/soundSticker|soundSticker.ts]] & [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]] strip duplicate `audioStickerMessage` during field-134 encode and hydrate audio cleanly from both custom wire tags and `audioStickerMessage`.
  - **ViewOnce Removed (`TASK-032`, `view_once_unavailable_fanout`)**: WhatsApp servers withhold ViewOnce encryption keys and media locators (`msg.key.isViewOnce` with empty `msg.message`) from linked companion devices across WhatsApp Web / Baileys, so `.rvo` (`viewonce.ts`), `.antiviewonce` (`antiviewonce.ts`), `viewOnceHelper.ts`, and UI toggles were retired (preserving DB column `anti_viewonce_enabled` for schema compatibility and keeping quiet `logger.debug` handling in [[Hoshino-Backend/modules/baileys/handlers/message.handler|message.handler.ts]] so withheld stubs do not emit warning noise).
  - **Group Moderation Exemptions & Edited Messages**: [[Hoshino-Backend/modules/baileys/utils/groupModeration|groupModeration.ts]] intentionally exempts Group Admins, Bot Owners, and `fromMe` bot messages (`botEnabled` must also be `true`). Enforces moderation on `MESSAGE_EDIT` via [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|interactiveMessages.ts]] (`handleMessagesUpdateEvents`) and unwraps nested containers via `normalizeMessageContent()`.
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
