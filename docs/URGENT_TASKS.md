---
tags: [urgent, tasks, queue, hoshino]
aliases: [Urgent Tasks, Active Urgent Queue]
updated: 2026-12-11
---

# Hoshino — Active Urgent Tasks

> [!NOTE]
> Single source of truth for ad-hoc urgent bugs, production blockers, and immediate hotfixes. Planned multi-phase features remain tracked in [[tasks/README|Task Tracker Hub (`docs/tasks/`)]].
> Per [urgent-tasks-rule.md](../.agents/rules/urgent-tasks-rule.md), completed urgent items MUST be deleted immediately after archiving root cause and verification notes into [[MEMORY|docs/MEMORY.md]] / `docs/memory/`.

---

## Active Queue

### `URGENT-003` (P1) — Frontend `PairingCodeGuide` Clipboard Crash on HTTP LAN (`TypeError: Cannot read properties of undefined (reading 'writeText')`)

- **Reported**: 2026-12-11 (Crashlytics issue `#58`, `5x`, `2026-12-10T05:42:46Z`–`2026-12-10T05:44:20Z`)
- **Status**: Open (Root Cause Confirmed — Frontend Fix Pending)
- **Symptom**:
  - Clicking **Copy Pairing Code** on `http://10.185.149.106:3041/console` throws `TypeError: Cannot read properties of undefined (reading 'writeText')` at `handleCopy`.
- **Verified Root Cause**:
  - In [[Hoshino-Frontend/components/modals/PairingCodeGuide|PairingCodeGuide.tsx]] ([PairingCodeGuide.tsx](../Hoshino-Frontend/src/components/modals/PairingCodeGuide.tsx)), `handleCopy` calls `navigator.clipboard.writeText(pairingCode)` unconditionally without checking `navigator.clipboard` or handling non-secure HTTP contexts (`http://<LAN-IP>:3041`, where browsers leave `navigator.clipboard` undefined).
- **Proposed Fix**:
  - Add a secure-context guard (`navigator.clipboard?.writeText`) with a `document.execCommand("copy")` temporary `<textarea>` fallback and `try/catch` error handling in `PairingCodeGuide.tsx` (and align similar clipboard handlers if needed).
- **Acceptance Criteria**:
  - [ ] Copying the pairing code works without throwing on both HTTPS/`localhost` and plain HTTP LAN origins.
  - [ ] Frontend checks (`bun run typecheck`, `bun run lint`, `bun run build`) pass and Crashlytics issue `#58` is resolved.

### `URGENT-004` (P2) — Backend `downloadMessageMedia` Fails on `audioStickerMessage` (`MediaConversionError`)

- **Reported**: 2026-12-11 (Crashlytics issue `#54`, `1x`, `2026-12-09T09:20:18.926Z`)
- **Status**: Open (Root Cause Confirmed — Backend Fix Pending)
- **Symptom**:
  - Requesting decrypted media for a sound sticker (`AC663859918BC1CA9BCBA2F19203D461`) logs `Failed to download media for message ...: Error: "audioStickerMessage" message is not a media message` and returns `404`.
- **Verified Root Cause**:
  - `GET /api/agents/:id/messages/:msgId/media` in [[Hoshino-Backend/routes/messages|messages.ts]] ([messages.ts](../Hoshino-Backend/src/routes/messages.ts)) invokes `socketManager.downloadMessageMedia()` in [[Hoshino-Backend/modules/baileys/socket|socket.ts]] ([socket.ts](../Hoshino-Backend/src/modules/baileys/socket.ts)), which passes `rawMsg` directly to Baileys `downloadMediaMessage()`. Baileys rejects custom `audioStickerMessage` envelopes because the inner `stickerMessage` lives at `rawMsg.message.audioStickerMessage.message.stickerMessage` (already handled for bot commands in [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]] ([stickerMediaHelper.ts](../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts))).
- **Proposed Fix**:
  - Unwrap `audioStickerMessage?.message?.stickerMessage` into a synthetic `stickerMessage` `WAMessage` before calling `downloadMediaMessage()` in `downloadMessageMedia()`, or return `null` cleanly without emitting a Crashlytics `error` when no standard media payload exists.
- **Acceptance Criteria**:
  - [ ] `GET /api/agents/:id/messages/:msgId/media` decrypts `audioStickerMessage` stickers cleanly without logging `MediaConversionError`.
  - [ ] Backend checks (`bun run typecheck`, `bun run lint`, `bun test`) pass and Crashlytics issue `#54` is resolved.

### `URGENT-005` (P2) — Baileys `7.2.0` Telemetry Audit (`link_code_companion_reg` `Invalid buffer` & Transient Socket/Signal Errors)

- **Reported**: 2026-12-11 (Crashlytics issues `#55`, `#56`, `#57`, `#59`, `#64`, `#66`, `#69` observed `2026-12-09`–`2026-12-11`)
- **Status**: Open (Monitoring / Upstream Baileys `7.2.0` Investigation — Keep Backend Telemetry Reporting Intact)
- **Observed Telemetry**:
  - **`#59` (`agent_arif`, `1x`, `2026-12-10T05:42:58.830Z`)**: `[agent_arif] unexpected error in 'handling notification': Invalid buffer` in Baileys `messages-recv.js` (`link_code_companion_reg` -> `toRequiredBuffer`) ~23s after generating a pairing code when `primary_identity_pub` is absent in the notification node.
  - **`#56` (`agent_nay`, `4x`, last `2026-12-11T01:05:40.728Z`) & `#66` (`agent_arif`, `2x`, last `2026-12-10T13:47:22.102Z`)**: `SignalError: transactWith failed, rolling back: no sender key record` on group `skmsg` decryption prior to sender key sync (auto-triggers retry receipt / `CIPHERTEXT` stub).
  - **`#64` (`agent_arif`, `3x`), `#55` (`agent_nay`, `2x`), `#69` (`agent_arif`, `1x`), `#57` (`agent_nay`, `1x`)**: Transient `stream errored out` (`503`) and `error in sending keep alive` disconnects that auto-reconnected within ~1s.
- **Decision & Action**:
  - Keep [[Hoshino-Backend/modules/baileys/utils/baileysLogger|baileysLogger.ts]] ([baileysLogger.ts](../Hoshino-Backend/src/modules/baileys/utils/baileysLogger.ts)) error reporting unchanged so Crashlytics continues surfacing Baileys socket/signal anomalies.
  - Open/track a GitHub issue for the upstream Baileys `7.2.0` `link_code_companion_reg` `Invalid buffer` edge case (`#59`) and monitor `#56`/`#66`/`#64`/`#55`/`#69`/`#57` recurrence rates.
- **Acceptance Criteria**:
  - [ ] Upstream/tracking GitHub issue documented for `#59` (`link_code_companion_reg` missing `primary_identity_pub`).
  - [ ] Monitor Crashlytics frequencies; mark resolved/ignored only after confirming no regression or reconnect loop.
