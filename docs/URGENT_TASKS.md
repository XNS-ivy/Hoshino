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

### `URGENT-005` (P2) — Baileys `7.2.0` Telemetry Audit (`link_code_companion_reg` `Invalid buffer` & Transient Socket/Signal Errors)

- **Reported**: 2026-12-11 (Crashlytics issues `#55`, `#56`, `#57`, `#59`, `#64`, `#66`, `#69` observed on VPS `2026-12-09`–`2026-12-11`)
- **Status**: Open (Monitoring / Upstream Reference Documented — Keep Backend Telemetry Reporting Intact)
- **Observed Telemetry**:
  - **`#59` (`agent_arif`, `1x`, `2026-12-10T05:42:58.830Z`)**: `[agent_arif] unexpected error in 'handling notification': Invalid buffer` in Baileys `messages-recv.js:1145-1149` (`link_code_companion_reg` -> `toRequiredBuffer`) ~23s after generating a pairing code when `primary_identity_pub` is absent in the notification node.
  - **`#56` (`agent_nay`, `4x`, last `2026-12-11T01:05:40.728Z`) & `#66` (`agent_arif`, `2x`, last `2026-12-10T13:47:22.102Z`)**: `SignalError: transactWith failed, rolling back: no sender key record` on group `skmsg` decryption prior to sender key sync (auto-triggers retry receipt / `CIPHERTEXT` stub).
  - **`#64` (`agent_arif`, `3x`), `#55` (`agent_nay`, `2x`), `#69` (`agent_arif`, `1x`), `#57` (`agent_nay`, `1x`)**: Transient `stream errored out` (`503`) and `error in sending keep alive` disconnects that auto-reconnected within ~1s.
- **Verified Upstream & Local Audit (`2026-12-11`)**:
  - Confirmed in `Hoshino-Backend/node_modules/baileys/lib/Socket/messages-recv.js:1145-1149` that `baileys@7.2.0` (latest published release) still calls `toRequiredBuffer(getBinaryNodeChildBuffer(linkCodeCompanionReg, 'primary_identity_pub'))` unconditionally.
  - Upstream match verified via GitHub: `WhiskeySockets/Baileys#2600` (`[BUG] link_code_companion_reg notification crashes with 'Invalid buffer' during pairing`, closed `Stale` `2026-07-10`, plus `#2488` closed) — archived in [[memory/02_TOOLCHAIN_CI_AND_GOTCHAS|02_TOOLCHAIN_CI_AND_GOTCHAS]].
  - Local PostgreSQL `public.crash_issues` query returned `0` rows (issues `#54`–`#69` reside on the VPS production database).
- **Decision & Action**:
  - Keep [[Hoshino-Backend/modules/baileys/utils/baileysLogger|baileysLogger.ts]] ([baileysLogger.ts](../Hoshino-Backend/src/modules/baileys/utils/baileysLogger.ts)) error reporting unchanged so Crashlytics continues surfacing Baileys socket/signal anomalies.
  - Monitor `#55`/`#56`/`#57`/`#59`/`#64`/`#66`/`#69` recurrence rates on VPS Crashlytics (and mark `#54` & `#58` `resolved` after deploying `TASK-036`).
- **Acceptance Criteria**:
  - [x] Upstream reference (`WhiskeySockets/Baileys#2600` / `#2488`) audited and documented in `docs/` without creating noisy duplicate issues.
  - [ ] Monitor VPS Crashlytics frequencies; mark resolved/ignored only after confirming no regression or reconnect loop.
