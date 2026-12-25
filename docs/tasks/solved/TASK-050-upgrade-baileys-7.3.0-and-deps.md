---
id: TASK-050
status: solved
tags: [task, solved, backend, frontend, baileys, upgrade]
aliases: [TASK-050, Upgrade Baileys 7.3.0 and Dependencies]
created: 2026-12-25
updated: 2026-12-25
---

# ✅ `TASK-050`: Upgrade `baileys` (`7.2.3` → `7.3.0`) & Outdated Backend/Frontend Dependencies

> **Status**: ✅ Solved
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

---

## 🎯 Objective & Scope

1. Upgraded **`baileys`** from `7.2.3` to **`7.3.0`** (released `2026-12-22`, Bun `1.4.4+` support, Offer Buttons, restored reply buttons & interactive lists, large-group & LID optimizations, poll/event helpers, group admin reports, `requestLocation`).
2. Upgraded all outdated Backend and Frontend dependencies to their latest compatible versions and aligned `biome.json` `$schema`.

---

## 🧩 Related Modules

- [[Hoshino-Backend/modules/baileys/README|Baileys Module MOC]]
- [[Hoshino-Backend/modules/baileys/socket|SocketManager]] — [socket.ts](../../../Hoshino-Backend/src/modules/baileys/socket.ts)
- [[Hoshino-Backend/modules/baileys/handlers/message.handler|Message Handler]] — [message.handler.ts](../../../Hoshino-Backend/src/modules/baileys/handlers/message.handler.ts)
- [[Hoshino-Backend/modules/baileys/utils/soundSticker|SoundSticker Codec]] — [soundSticker.ts](../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts)
- [[memory/02_TOOLCHAIN_CI_AND_GOTCHAS|Toolchain, CI & Gotchas]]

---

## 🛠️ Implemented Changes

1. **Backend ([package.json](../../../Hoshino-Backend/package.json), [biome.json](../../../Hoshino-Backend/biome.json), `bun.lock`)**:
   - `baileys`: `7.2.3` → **`7.3.0`**
   - `@electric-sql/pglite`: `0.6.3` → **`^0.6.4`**
   - `elysia`: `1.4.32` (`^1.4.30`) → **`^1.4.34`**
   - `@biomejs/biome` (dev): `2.6.11` → **`2.6.12`** (`$schema` updated in `biome.json`)
   - `@types/bun` (dev): `1.4.5` → **`1.5.0`** (`latest`)
   - `typescript` (peer): `7.0.2` → **`^7.1.2`**
   - Guardrail inspection:
     - `protococktail` remains `^3.1058448691.0`, `baileys-core` remains `^0.6.1`, `libsignal` remains `^7.0.1`.
     - `sticker-sound.js` is present and `soundSticker.test.ts` passes (`round-trips field-134 sound sticker encoding and decoding including deviceSentMessage`).
     - `process-message.js` handles `pollVote` natively inside `processMessageAddon()` (lines `195-260`); `handleIncomingPollVote` remains in place as the deduplicated fallback.
     - **Android Note**: `baileys@7.3.0` includes `engine-requirements.js` rejecting Node `< 20` on `preinstall` (Bun `1.4.4+` is supported). Ensure Android's `nodejs-mobile v18.20.4` bundle build is tested separately before shipping an OTA release.
2. **Frontend ([package.json](../../../Hoshino-Frontend/package.json), `bun.lock`)**:
   - `lucide-react`: `1.92.0` → **`^1.96.0`**
   - `react-router-dom`: `7.18.7` (`^7.18.2`) → **`^7.18.8`**
   - `@vitejs/plugin-react` (dev): `6.3.1` → **`^6.4.0`**
   - `oxlint` (dev): `1.98.0` → **`^1.99.0`**
   - `typescript` (dev): `7.0.2` → **`~7.1.2`**
   - `vite` (dev): `8.4.4` → **`^8.4.6`**

---

## ✅ Verification

- `Hoshino-Backend`:
  - `bun run typecheck`: passed (`0` errors)
  - `bunx biome lint .`: passed (`188` files, `0` errors)
  - `bun test`: **`115 pass, 1 timeout`** (`renderQuoteBubbleSticker` timed out at `5000.81ms` under parallel CPU load) → re-ran standalone (`bun test -t "renderQuoteBubbleSticker"`): **passed in `232.17ms` (`116/116` total verified)**
- `Hoshino-Frontend`:
  - `bun run typecheck`: passed (`0` errors)
  - `bun run lint` (`oxlint`): passed (`0` warnings, `0` errors across `89` files)
  - `bun run build`: `vite v8.4.6` production build succeeded (`2.46s`)
- **Audit Note (`bun audit`)**:
  - Frontend: **`0` vulnerabilities** (`99` packages checked).
  - Backend: **`25` transitive vulnerabilities** (`7` high, `16` moderate, `2` low) under `btch-downloader` (`brace-expansion`, `esbuild`, `glob`, `markdown-it`, `minimatch`, `showdown`), `link-preview-js > cheerio` (`css-what`, `domutils`, `parse5`), and `nekosapi` (`axios`).
