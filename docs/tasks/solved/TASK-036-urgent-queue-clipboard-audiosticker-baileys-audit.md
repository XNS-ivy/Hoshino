---
id: TASK-036
status: solved
priority: P1-urgent
tags: [task, solved, urgent, p1, p2, frontend, backend, baileys, crashlytics]
aliases: [TASK-036, Urgent Queue Execution (URGENT-003 URGENT-004 URGENT-005)]
created: 2026-12-11
updated: 2026-12-11
---

# ✅ `TASK-036` (P1/P2): Execute Active Urgent Queue (`URGENT-003`, `URGENT-004`, `URGENT-005`)

> **Status**: ✅ Solved (Backend & Frontend Verified — Awaiting VPS Production Runtime Verification)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]] · **Queue**: [[URGENT_TASKS|Urgent Tasks Queue]]

---

## 🎯 Implemented Fixes & Telemetry Audit

1. **`URGENT-003` (P1 — HTTP LAN Clipboard Crash, Auto-Cleared)**:
   - Added [[Hoshino-Frontend/utils/clipboard|clipboard.ts]] ([clipboard.ts](../../../Hoshino-Frontend/src/utils/clipboard.ts)) exporting `copyTextToClipboard(text)` (`navigator.clipboard.writeText` with offscreen `<textarea>` + `document.execCommand("copy")` fallback preserving focus and DOM selection).
   - Adopted across [[Hoshino-Frontend/components/modals/PairingCodeGuide|PairingCodeGuide.tsx]] (with `"idle" | "copied" | "failed"` state + non-crashing `.modal-alert--amber` manual-copy prompt), [[Hoshino-Frontend/components/analytics/AnalyticsSdkTab|AnalyticsSdkTab.tsx]], and [[Hoshino-Frontend/components/modals/CrashlyticsModal|CrashlyticsModal.tsx]].
2. **`URGENT-004` (P2 — `audioStickerMessage` Media Download, Auto-Cleared)**:
   - Added `resolveDownloadableMediaMessage()` in [[Hoshino-Backend/modules/baileys/utils/soundSticker|soundSticker.ts]] ([soundSticker.ts](../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts)) to unwrap `audioStickerMessage`, `ephemeralMessage`, `deviceSentMessage`, `protocolMessage.editedMessage`, and template envelopes into a single-key `WAMessage` (preserving the media object reference for `reuploadRequest`).
   - Wired into [[Hoshino-Backend/modules/baileys/socket|socket.ts]] (`downloadMessageMedia()` + `isExpectedUnavailableMediaError()`), [[Hoshino-Backend/services/contextBuilder|contextBuilder.ts]], [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]], and [[Hoshino-Backend/modules/baileys/utils/messageParser|messageParser.ts]].
   - Added unit test coverage in [soundSticker.test.ts](../../../Hoshino-Backend/tests/soundSticker.test.ts).
3. **`URGENT-005` (P2 — Baileys `7.2.0` Telemetry Audit, Archived & Cleared)**:
   - Confirmed `baileys@7.2.0` (`messages-recv.js:1145-1149`) still omits the `primary_identity_pub` guard matching upstream `WhiskeySockets/Baileys#2600` (closed `Stale`) and `#2488`, alongside expected pre-sync `SignalError: no sender key record` (`auth-utils.js:402`) and transient `503`/keep-alive reconnects.
   - Kept [[Hoshino-Backend/modules/baileys/utils/baileysLogger|baileysLogger.ts]] error reporting intact, audited local PostgreSQL `public.crash_issues` (`0` rows locally; `#54`–`#69` reside on VPS), archived all findings into [[memory/02_TOOLCHAIN_CI_AND_GOTCHAS|02_TOOLCHAIN_CI_AND_GOTCHAS]], and cleared [[URGENT_TASKS|docs/URGENT_TASKS.md]] back to `*(No active urgent tasks)*`.

---

## ✅ Verification Results (`2026-12-11`)
- **Backend (`Hoshino-Backend/`)**: `bun run typecheck` (`0` errors), `bunx biome lint .` (`173` files, `0` errors), `bun test` (`84` pass, `0` fail, `626` assertions across `14` files).
- **Frontend (`Hoshino-Frontend/`)**: `bun run typecheck` (`0` errors), `bun run lint` (`oxlint`: `0` warnings, `0` errors across `87` files), `bun run build` (`tsc -b && vite build` succeeded in `7.49s`).
- **Pending VPS Runtime Verification**:
  - [ ] Verify HTTP LAN `Copy Pairing Code` and `audioStickerMessage` rendering on live VPS deployment, then mark Crashlytics `#54` & `#58` as `resolved` and continue monitoring `URGENT-005`.
